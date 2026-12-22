import type { ThemeRegistration } from "shiki";

/**
 * The Shiki theme of the docs' code blocks: the Fishjam code card, ink in
 * both colour modes, coloured with the design system's code tokens
 * (--colors-code-*), as on fishjam.io. Colours are CSS variables, so the
 * tokens stay the single source; Shiki writes them into inline styles as
 * they are. The names are short because every token carries one: the
 * --fjc-* variables are set to the tokens in src/css/code.css.
 */
const fg = "var(--fjc-fg)";
const muted = "var(--fjc-mute)";
const keyword = "var(--fjc-kw)";
const fn = "var(--fjc-fn)";
const string = "var(--fjc-str)";
const constant = "var(--fjc-num)";
const punctuation = "var(--fjc-punc)";
const invalid = "var(--fjc-bad)";

export const fishjamInkTheme: ThemeRegistration = {
  name: "fishjam-ink",
  type: "dark",
  colors: {
    "editor.background": "var(--fj-code-bg)",
    "editor.foreground": fg,
  },
  tokenColors: [
    {
      scope: ["comment", "punctuation.definition.comment", "string.comment"],
      settings: { foreground: muted, fontStyle: "italic" },
    },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.operator.new",
        "keyword.operator.expression",
        "keyword.operator.logical.python",
        "keyword.control",
        "variable.language.this",
        "variable.language.self",
      ],
      settings: { foreground: keyword },
    },
    {
      scope: [
        "keyword.operator",
        "keyword.operator.assignment",
        "keyword.operator.arithmetic",
      ],
      settings: { foreground: fg },
    },
    {
      scope: [
        "string",
        "punctuation.definition.string",
        "string.template",
        "markup.inline.raw",
      ],
      settings: { foreground: string },
    },
    {
      scope: [
        "punctuation.definition.template-expression",
        "punctuation.section.embedded",
      ],
      settings: { foreground: keyword },
    },
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call entity.name.function",
        "entity.name.command",
        "support.function.builtin.shell",
      ],
      settings: { foreground: fn },
    },
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.other.inherited-class",
        "support.type",
        "support.class",
        "entity.name.tag",
        "support.class.component",
        "entity.name.namespace",
      ],
      settings: { foreground: fn },
    },
    {
      scope: ["entity.other.attribute-name"],
      settings: { foreground: keyword },
    },
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "support.constant",
        "variable.other.enummember",
      ],
      settings: { foreground: constant },
    },
    {
      scope: [
        "variable",
        "variable.parameter",
        "variable.other.readwrite",
        "variable.other.property",
        "meta.object-literal.key",
        "support.variable",
      ],
      settings: { foreground: fg },
    },
    {
      scope: ["variable.other.constant", "variable.other.readwrite.alias"],
      settings: { foreground: fg },
    },
    {
      scope: [
        "punctuation",
        "meta.brace",
        "punctuation.separator",
        "punctuation.terminator",
        "punctuation.definition.tag",
      ],
      settings: { foreground: punctuation },
    },
    {
      scope: [
        "support.type.property-name.json",
        "support.type.property-name",
        "entity.name.tag.yaml",
        "entity.name.tag.toml",
      ],
      settings: { foreground: fn },
    },
    {
      scope: [
        "string.unquoted.argument.shell",
        "constant.other.option",
        "variable.other.normal.shell",
      ],
      settings: { foreground: fg },
    },
    {
      scope: ["markup.heading", "markup.bold"],
      settings: { foreground: keyword, fontStyle: "bold" },
    },
    {
      scope: ["markup.italic"],
      settings: { fontStyle: "italic" },
    },
    {
      scope: ["markup.inserted"],
      settings: { foreground: fn },
    },
    {
      scope: ["invalid", "markup.deleted"],
      settings: { foreground: invalid },
    },
  ],
};
