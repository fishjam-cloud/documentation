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
 * what the page's cards link to.
 */

const BATCH = 64;

type Page = { source: string; permalink: string; title: string };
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

type IndexCategory = SidebarItemCategory & {
  link: Extract<SidebarItemCategory["link"], { type: "generated-index" }>;
};

/** The categories in `items` that have a generated index page. */
function indexCategories(items: SidebarItem[]): IndexCategory[] {
  return items.flatMap((item) => {
    if (item.type !== "category") return [];
    const nested = indexCategories(item.items);
    return item.link?.type === "generated-index"
      ? [item as IndexCategory, ...nested]
      : nested;
  });
}

/** The Markdown of each category index page of `version`. */
function indexPagesOf(version: LoadedVersion, baseUrl: string): IndexPage[] {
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

  const categories = Object.values(version.sidebars).flatMap(indexCategories);
  const seen = new Set<string>();

  return categories.flatMap((category) => {
    const { permalink, title, description } = category.link;
    if (seen.has(permalink)) return [];
    seen.add(permalink);

    const blocks: string[] = [`# ${title ?? category.label}`];
    if (oneLine(description)) blocks.push(oneLine(description));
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
    return [{ permalink, markdown: `${blocks.join("\n\n")}\n` }];
  });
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

/**
 * The MDX body as Markdown: imports dropped, imported Markdown fragments
 * written out where they are used. `file` is where the body comes from.
 */
async function expandBody(
  body: string,
  file: string,
  siteDir: string,
  depth = 0,
): Promise<string> {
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
        siteDir,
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
      return [fragment ?? line];
    })
    .join("\n");
}

export async function toMarkdown(
  raw: string,
  fallbackTitle: string,
  file: string,
  siteDir: string,
): Promise<string> {
  const { body, title } = frontMatterOf(raw);
  const text = (await expandBody(body, file, siteDir)).replace(/^\s+/, "");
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
      pages = versions.flatMap((version) =>
        version.docs.map((doc) => ({
          source: doc.source,
          permalink: doc.permalink,
          title: doc.title,
        })),
      );
      indexPages = versions.flatMap((version) =>
        indexPagesOf(version, context.baseUrl),
      );
    },

    async postBuild({ outDir }) {
      const write = async (permalink: string, markdown: string) => {
        const target = targetOf(permalink, context.baseUrl, outDir);
        await fs.mkdir(path.dirname(target), { recursive: true });
        await fs.writeFile(target, markdown);
      };

      for (let start = 0; start < pages.length; start += BATCH) {
        await Promise.all(
          pages.slice(start, start + BATCH).map(async (page) => {
            const file = path.join(
              context.siteDir,
              page.source.replace(/^@site\//, ""),
            );
            const raw = await fs.readFile(file, "utf8");
            await write(
              page.permalink,
              await toMarkdown(raw, page.title, file, context.siteDir),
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
