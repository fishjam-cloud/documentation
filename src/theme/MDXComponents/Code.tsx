import React, { type ReactNode } from "react";
import CodeInline from "@theme/CodeInline";
import type { Props } from "@theme/MDXComponents/Code";

/* Inline code renders as CodeInline. The <code> of a code block is left as
   Shiki wrote it; the card around it, with the copy button, is Pre.tsx. */
function isInline(props: Props): boolean {
  return (
    // Empty code blocks have no children,
    // see https://github.com/facebook/docusaurus/pull/9704
    typeof props.children !== "undefined" &&
    React.Children.toArray(props.children).every(
      (child) => typeof child === "string" && !child.includes("\n"),
    )
  );
}

export default function MDXCode(props: Props): ReactNode {
  return isInline(props) ? <CodeInline {...props} /> : <code {...props} />;
}
