import fs from "node:fs/promises";
import path from "node:path";
import type { LoadContext, Plugin } from "@docusaurus/types";
import type { LoadedContent } from "@docusaurus/plugin-content-docs";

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
 */

const BATCH = 64;

type Page = { source: string; permalink: string; title: string };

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

  return {
    name: "fishjam-markdown-pages",

    async allContentLoaded({ allContent }) {
      const docs = allContent["docusaurus-plugin-content-docs"]?.default as
        | LoadedContent
        | undefined;
      pages =
        docs?.loadedVersions.flatMap((version) =>
          version.docs.map((doc) => ({
            source: doc.source,
            permalink: doc.permalink,
            title: doc.title,
          })),
        ) ?? [];
    },

    async postBuild({ outDir }) {
      const base = context.baseUrl.replace(/\/$/, "");

      for (let start = 0; start < pages.length; start += BATCH) {
        await Promise.all(
          pages.slice(start, start + BATCH).map(async (page) => {
            const file = path.join(
              context.siteDir,
              page.source.replace(/^@site\//, ""),
            );
            const raw = await fs.readFile(file, "utf8");
            const relative = (
              page.permalink.startsWith(base)
                ? page.permalink.slice(base.length)
                : page.permalink
            ).replace(/^\/+|\/+$/g, "");
            const target = path.join(
              outDir,
              relative === "" ? "index.md" : `${relative}.md`,
            );
            await fs.mkdir(path.dirname(target), { recursive: true });
            await fs.writeFile(
              target,
              await toMarkdown(raw, page.title, file, context.siteDir),
            );
          }),
        );
      }
    },
  };
}
