import { visit } from "unist-util-visit";
import { toString } from "mdast-util-to-string";

/**
 * Marks the parts of the SDK reference pages that TypeDoc writes as plain
 * Markdown, so src/css/api.css can style them:
 *
 * - `> **name**: type` signatures become .fj-api-signature;
 * - "Defined in: [file.ts:9](...)" lines become .fj-api-source;
 * - a "Deprecated" heading and what follows it, up to the next heading of
 *   the same or a higher level, go into a .fj-api-deprecated panel.
 *
 * Only Markdown files under an api/ folder are touched: the hand-written
 * pages are MDX and keep their blockquotes.
 */
function isTypeDocPage(file) {
  const path = file.path ?? file.history?.[0] ?? "";
  return /[\\/]api[\\/]/.test(path) && path.endsWith(".md");
}

function addClass(node, className) {
  node.data ??= {};
  node.data.hProperties ??= {};
  const current = node.data.hProperties.className;
  node.data.hProperties.className = [
    ...(Array.isArray(current) ? current : current ? [current] : []),
    className,
  ];
}

function isDeprecatedHeading(node) {
  return node.type === "heading" && toString(node).trim() === "Deprecated";
}

function wrapDeprecated(parent) {
  const children = [];
  for (let index = 0; index < parent.children.length; index += 1) {
    const node = parent.children[index];
    if (!isDeprecatedHeading(node)) {
      children.push(node);
      continue;
    }
    const body = [node];
    while (
      index + 1 < parent.children.length &&
      !(
        parent.children[index + 1].type === "heading" &&
        parent.children[index + 1].depth <= node.depth
      )
    ) {
      index += 1;
      body.push(parent.children[index]);
    }
    children.push({
      type: "fjApiDeprecated",
      data: {
        hName: "div",
        hProperties: { className: ["fj-api-deprecated"] },
      },
      children: body,
    });
  }
  parent.children = children;
}

export default function remarkTypeDocPages() {
  return (tree, file) => {
    if (!isTypeDocPage(file)) return;

    visit(tree, (node) => {
      if (node.type === "blockquote") {
        addClass(node, "fj-api-signature");
      } else if (
        node.type === "paragraph" &&
        node.children[0]?.type === "text" &&
        node.children[0].value.startsWith("Defined in:")
      ) {
        addClass(node, "fj-api-source");
      }
    });

    wrapDeprecated(tree);
  };
}
