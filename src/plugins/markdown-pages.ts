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
 * with the title as its first heading.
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

/** Drops top-level MDX import lines, leaving code blocks alone. */
function withoutImports(body: string): string {
  let fence: string | null = null;
  return body
    .split("\n")
    .filter((line) => {
      const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
      if (marker) {
        if (!fence) fence = marker;
        else if (marker.startsWith(fence)) fence = null;
        return true;
      }
      return fence !== null || !/^import\s.+from\s+["'].+["'];?\s*$/.test(line);
    })
    .join("\n");
}

export function toMarkdown(raw: string, fallbackTitle: string): string {
  const { body, title } = frontMatterOf(raw);
  const text = withoutImports(body).replace(/^\s+/, "");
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
            await fs.writeFile(target, toMarkdown(raw, page.title));
          }),
        );
      }
    },
  };
}
