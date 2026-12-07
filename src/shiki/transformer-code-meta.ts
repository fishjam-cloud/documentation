import type { ShikiTransformer } from "shiki";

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
  };
}
