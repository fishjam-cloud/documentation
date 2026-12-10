import { visit } from "unist-util-visit";

/**
 * Marks <Tabs> whose every <TabItem> holds a single code block (npm / yarn /
 * pnpm, TypeScript / Python...) with the class "fj-code-tabs", so the tab row
 * becomes the header of the code card (src/css/code.css). Runs after
 * npm2yarn, which writes such tabs itself.
 */
const CLASS_NAME = "fj-code-tabs";

function isJsx(node, name) {
  return (
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
    node.name === name
  );
}

function isBlank(node) {
  return node.type === "text" && node.value.trim() === "";
}

function holdsOneCodeBlock(tabItem) {
  const children = tabItem.children.filter((child) => !isBlank(child));
  return children.length === 1 && children[0].type === "code";
}

export default function remarkMarkCodeTabs() {
  return (tree) => {
    visit(tree, (node) => {
      if (!isJsx(node, "Tabs")) return;

      const items = node.children.filter((child) => !isBlank(child));
      const isCodeTabs =
        items.length > 0 &&
        items.every(
          (item) => isJsx(item, "TabItem") && holdsOneCodeBlock(item),
        );
      if (!isCodeTabs) return;

      const attribute = node.attributes.find(
        (attr) => attr.type === "mdxJsxAttribute" && attr.name === "className",
      );
      if (!attribute) {
        node.attributes.push({
          type: "mdxJsxAttribute",
          name: "className",
          value: CLASS_NAME,
        });
      } else if (typeof attribute.value === "string") {
        attribute.value = `${attribute.value} ${CLASS_NAME}`.trim();
      }
      // A className given as an expression is left as it is.
    });
  };
}
