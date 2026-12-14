import fs from "node:fs/promises";
import path from "node:path";
import type { LoadContext, Plugin } from "@docusaurus/types";
import type {
  LoadedContent,
  LoadedVersion,
} from "@docusaurus/plugin-content-docs";
import type {
  SidebarItem,
  SidebarItemCategory,
} from "@docusaurus/plugin-content-docs/src/sidebars/types.js";

/**
 * Writes a Markdown copy of every doc, in every version, next to its page:
 * /docs/tutorials/react-quick-start → /docs/tutorials/react-quick-start.md
 * (the docs root → /docs/index.md). The page actions (Copy page, View as
 * Markdown, Open in ChatGPT / Claude) use these files; agents can read them
 * directly. docusaurus-plugin-llms covers the current version only.
 *
 * The copy is the page's source without its front matter and MDX imports,
 * with the title as its first heading. Shared Markdown fragments that the
 * page imports (`import Note from "../_common/note.mdx"`, used as `<Note />`
 * on a line of its own) are written out in place.
 *
 * The index pages of categories (/docs/how-to, /docs/category/recordings)
 * have no source: their copy is the title, the description and a list of
 * what the page's cards link to. A category's own page (its index.mdx) gets
 * the same list where it shows its cards with `<DocCardList />`.
 */

const BATCH = 64;

type Page = {
  source: string;
  permalink: string;
  title: string;
  /** The page lists its category's pages with `<DocCardList />`. */
  cards?: string;
};
type IndexPage = { permalink: string; markdown: string };

/* Unlinked categories that only label a run of pages
   (sidebars/generator.ts); an index page shows them as titled sections. */
const GROUP_CLASS = "fj-sidebar-group";

/** Where the copy of the page at `permalink` goes in the build. */
function targetOf(permalink: string, baseUrl: string, outDir: string): string {
  const base = baseUrl.replace(/\/$/, "");
  const relative = (
    permalink.startsWith(base) ? permalink.slice(base.length) : permalink
  ).replace(/^\/+|\/+$/g, "");
  return path.join(outDir, relative === "" ? "index.md" : `${relative}.md`);
}

/** The URL of the Markdown copy of the page at `permalink`, as targetOf
    writes it (and src/components/PageActions links to it). */
function markdownUrl(permalink: string, baseUrl: string): string {
  const root = baseUrl.replace(/\/$/, "");
  const page = permalink.replace(/\/$/, "");
  return page === root ? `${root}/index.md` : `${page}.md`;
}

function oneLine(text: string | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** All categories in `items`, nested ones included. */
function categoriesIn(items: SidebarItem[]): SidebarItemCategory[] {
  return items.flatMap((item) =>
    item.type === "category" ? [item, ...categoriesIn(item.items)] : [],
  );
}

/**
 * What the cards on the category pages of `version` link to, as Markdown:
 * the whole copy of each generated index page, and the list that stands in
 * for `<DocCardList />` on a category's own page (keyed by its permalink).
 */
function categoryPagesOf(
  version: LoadedVersion,
  baseUrl: string,
): { indexPages: IndexPage[]; cardLists: Map<string, string> } {
  const docs = new Map(version.docs.map((doc) => [doc.id, doc]));
  const base = baseUrl.replace(/\/$/, "");

  /** Where the item's card leads: a page's Markdown copy, or a link. A
      category without a page of its own leads to its first page, as its
      card does. */
  const urlOf = (item: SidebarItem): string | undefined => {
    if (item.type === "doc" || item.type === "ref") {
      const doc = docs.get(item.id);
      return doc && !doc.unlisted
        ? markdownUrl(doc.permalink, baseUrl)
        : undefined;
    }
    if (item.type === "link") {
      return item.href.startsWith("/") && !item.href.startsWith(`${base}/`)
        ? `${base}${item.href}`
        : item.href;
    }
    if (item.type !== "category") return undefined;
    const link = item.link;
    if (link?.type === "generated-index") {
      return markdownUrl(link.permalink, baseUrl);
    }
    if (link?.type === "doc") return urlOf({ type: "doc", id: link.id });
    for (const child of item.items) {
      const url = urlOf(child);
      if (url) return url;
    }
    return undefined;
  };

  const entry = (item: SidebarItem): string | null => {
    const url = urlOf(item);
    if (!url) return null;
    let label: string;
    let description: string | undefined;
    if (item.type === "doc" || item.type === "ref") {
      const doc = docs.get(item.id);
      label = item.label ?? doc?.frontMatter.sidebar_label ?? doc?.title ?? "";
      description = doc?.description;
    } else if (item.type === "category" || item.type === "link") {
      label = item.label;
      description = item.description;
    } else {
      return null;
    }
    const text = label.replace(/[[\]]/g, "\\$&");
    const about = oneLine(description);
    return `- [${text}](${url})${about ? `: ${about}` : ""}`;
  };

  /** A list of the category's cards, and a titled list for each group. */
  const cardsOf = (category: SidebarItemCategory): string => {
    const blocks: string[] = [];
    let list: string[] = [];
    const flush = () => {
      if (list.length) blocks.push(list.join("\n"));
      list = [];
    };
    for (const item of category.items) {
      if (item.type === "category" && item.className === GROUP_CLASS) {
        flush();
        blocks.push(`## ${item.label}`);
        list = item.items
          .map(entry)
          .filter((line): line is string => line !== null);
        flush();
      } else {
        const line = entry(item);
        if (line) list.push(line);
      }
    }
    flush();
    return blocks.join("\n\n");
  };

  const indexPages: IndexPage[] = [];
  const cardLists = new Map<string, string>();
  for (const category of Object.values(version.sidebars).flatMap(
    categoriesIn,
  )) {
    const link = category.link;
    if (link?.type === "generated-index") {
      if (indexPages.some((page) => page.permalink === link.permalink)) {
        continue;
      }
      const blocks = [`# ${link.title ?? category.label}`];
      if (oneLine(link.description)) blocks.push(oneLine(link.description));
      blocks.push(cardsOf(category));
      indexPages.push({
        permalink: link.permalink,
        markdown: `${blocks.join("\n\n")}\n`,
      });
    } else if (link?.type === "doc") {
      const doc = docs.get(link.id);
      if (doc) cardLists.set(doc.permalink, cardsOf(category));
    }
  }
  return { indexPages, cardLists };
}

function frontMatterOf(raw: string): { body: string; title?: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { body: raw };
  const title = match[1].match(/^title:\s*(.+)$/m)?.[1]?.trim();
  return {
    body: raw.slice(match[0].length),
    title: title?.replace(/^(["'])(.*)\1$/, "$2"),
  };
}

const IMPORT = /^import\s.+from\s+["'].+["'];?\s*$/;
const FRAGMENT_IMPORT = /^import\s+(\w+)\s+from\s+["'](.+\.mdx?)["'];?\s*$/;
const FRAGMENT_USE = /^\s*<(\w+)\s*\/>\s*$/;
const MAX_DEPTH = 5;

/** Lines of `body`, each with whether it sits inside a code fence. */
function linesOf(body: string): { line: string; code: boolean }[] {
  let fence: string | null = null;
  return body.split("\n").map((line) => {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
    if (!marker) return { line, code: fence !== null };
    if (!fence) fence = marker;
    else if (marker.startsWith(fence)) fence = null;
    return { line, code: true };
  });
}

type Sources = {
  siteDir: string;
  /** The URL of the Markdown copy of the doc in `file`, if it is a doc. */
  copyOf: (file: string) => string | undefined;
};

/* A link to a source file, `[Join](./connecting.mdx#join)`. Docusaurus
   resolves it to the page; in a copy it would lead nowhere, so it becomes
   a link to the copy of that page, in the same version. */
const FILE_LINK = /\]\((?![a-z][a-z+.-]*:|\/|#)([^)\s]+?\.mdx?)(#[^)\s]*)?\)/gi;

function relinked(line: string, file: string, sources: Sources): string {
  return line.replace(FILE_LINK, (link, target: string, hash = "") => {
    const copy = sources.copyOf(
      path.resolve(path.dirname(file), decodeURI(target)),
    );
    return copy ? `](${copy}${hash})` : link;
  });
}

/**
 * The MDX body as Markdown: imports dropped, imported Markdown fragments
 * written out where they are used, links to source files turned into links
 * to their copies. `file` is where the body comes from.
 */
async function expandBody(
  body: string,
  file: string,
  sources: Sources,
  depth = 0,
): Promise<string> {
  const { siteDir } = sources;
  const lines = linesOf(body);

  const fragments = new Map<string, string>();
  await Promise.all(
    lines.map(async ({ line, code }) => {
      const match = code ? null : line.match(FRAGMENT_IMPORT);
      if (!match || depth >= MAX_DEPTH) return;
      const [, name, source] = match;
      const fragment = source.startsWith("@site/")
        ? path.join(siteDir, source.slice("@site/".length))
        : path.resolve(path.dirname(file), source);
      const raw = await fs.readFile(fragment, "utf8");
      const text = await expandBody(
        frontMatterOf(raw).body,
        fragment,
        sources,
        depth + 1,
      );
      fragments.set(name, text.trim());
    }),
  );

  return lines
    .flatMap(({ line, code }) => {
      if (code) return [line];
      if (IMPORT.test(line)) return [];
      const fragment = fragments.get(line.match(FRAGMENT_USE)?.[1] ?? "");
      return [fragment ?? relinked(line, file, sources)];
    })
    .join("\n");
}

const CARD_LIST = /^\s*<DocCardList\s*\/>\s*$/;

/** `cards`, when given, stands in for a `<DocCardList />` line. */
export async function toMarkdown(
  raw: string,
  fallbackTitle: string,
  file: string,
  sources: Sources,
  cards?: string,
): Promise<string> {
  const { body, title } = frontMatterOf(raw);
  const expanded = await expandBody(body, file, sources);
  const text = linesOf(expanded)
    .map(({ line, code }) =>
      cards && !code && CARD_LIST.test(line) ? cards : line,
    )
    .join("\n")
    .replace(/^\s+/, "");
  const heading = /^#\s/.test(text) ? "" : `# ${title ?? fallbackTitle}\n\n`;
  return `${heading}${text.trimEnd()}\n`;
}

export default function markdownPages(context: LoadContext): Plugin {
  let pages: Page[] = [];
  let indexPages: IndexPage[] = [];

  return {
    name: "fishjam-markdown-pages",

    async allContentLoaded({ allContent }) {
      const docs = allContent["docusaurus-plugin-content-docs"]?.default as
        | LoadedContent
        | undefined;
      const versions = docs?.loadedVersions ?? [];
      pages = [];
      indexPages = [];
      for (const version of versions) {
        const categoryPages = categoryPagesOf(version, context.baseUrl);
        indexPages.push(...categoryPages.indexPages);
        pages.push(
          ...version.docs.map((doc) => ({
            source: doc.source,
            permalink: doc.permalink,
            title: doc.title,
            cards: categoryPages.cardLists.get(doc.permalink),
          })),
        );
      }
    },

    async postBuild({ outDir }) {
      const fileOf = (page: Page) =>
        path.join(context.siteDir, page.source.replace(/^@site\//, ""));
      const copies = new Map(
        pages.map((page) => [
          fileOf(page),
          markdownUrl(page.permalink, context.baseUrl),
        ]),
      );
      const sources: Sources = {
        siteDir: context.siteDir,
        copyOf: (file) => copies.get(file),
      };

      const write = async (permalink: string, markdown: string) => {
        const target = targetOf(permalink, context.baseUrl, outDir);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, markdown);
      };

      for (let start = 0; start < pages.length; start += BATCH) {
        await Promise.all(
          pages.slice(start, start + BATCH).map(async (page) => {
            const file = fileOf(page);
            const raw = await fs.readFile(file, "utf8");
            await write(
              page.permalink,
              await toMarkdown(raw, page.title, file, sources, page.cards),
            );
          }),
        );
      }

      await Promise.all(
        indexPages.map((page) => write(page.permalink, page.markdown)),
      );
    },
  };
}
