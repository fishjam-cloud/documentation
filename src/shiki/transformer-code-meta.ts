import type { ShikiTransformer } from "shiki";
import type { ElementContent } from "hast";

/**
 * Carries what the fence says about a code block onto its <pre>, for the
 * code card (src/theme/MDXComponents/Pre.tsx) to show:
 *
 * - data-language: the fence's language, e.g. "tsx";
 * - data-title: its file name, from title="app.json" or title='app.json';
 * - data-compact: a single-line shell command without a title, shown as a
 *   slim card without a header.
 *
 * Shiki replaces the whole <pre>, so without this the title written in the
 * fence would be lost.
 *
 * It also drops blank lines at the start of a block.
 */
const TITLE = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/;
const SHELL = new Set(["bash", "sh", "shell", "zsh", "console", "shellscript"]);

export function transformerCodeMeta(): ShikiTransformer {
  return {
    name: "fishjam:code-meta",
    pre(node) {
      const raw = this.options.meta?.__raw ?? "";
      const title = raw.match(TITLE);
      const lang = String(this.options.lang ?? "text");
      node.properties["data-language"] = lang;

      if (title) {
        node.properties["data-title"] = title[1] ?? title[2];
      } else if (SHELL.has(lang) && this.lines.length === 1) {
        node.properties["data-compact"] = "true";
      }
    },
    code(node) {
      // Twoslash keeps the empty line that often follows `// ---cut---`:
      // a block starts at its first line of code.
      while (node.children.length > 0 && isBlankLine(node.children[0])) {
        node.children.shift();
        const next = node.children[0];
        if (next?.type === "text" && next.value === "\n") node.children.shift();
      }
    },
  };
}

function isBlankLine(node: ElementContent): boolean {
  if (node.type === "text") return node.value.trim() === "";
  if (node.type !== "element") return false;
  return node.children.every(isBlankLine);
}
