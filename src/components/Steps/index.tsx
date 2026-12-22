import React, {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import clsx from "clsx";

/**
 * Numbered steps along a line. Each heading of the given level (h2 by
 * default) inside starts a step; everything up to the next one belongs to
 * it. Headings stay headings, so they keep their anchors and their place in
 * "On this page".
 *
 *   <Steps>
 *
 *   ## Install the package
 *   ...
 *   ## Set up the provider
 *   ...
 *
 *   </Steps>
 *
 * A number already written in a heading ("Step 1: ...", "1. ...") is not
 * shown twice: the step marker carries it.
 */

const LEADING_NUMBER = /^\s*(?:step\s+\d+\s*[:.\-–—]|\d+\s*[.)])\s*/i;

type HeadingProps = { id?: string; children?: ReactNode };

function withoutLeadingNumber(children: ReactNode): ReactNode {
  if (typeof children === "string") {
    return children.replace(LEADING_NUMBER, "");
  }
  if (Array.isArray(children) && typeof children[0] === "string") {
    return [children[0].replace(LEADING_NUMBER, ""), ...children.slice(1)];
  }
  return children;
}

export default function Steps({
  children,
  level = 2,
}: {
  children: ReactNode;
  level?: 2 | 3 | 4;
}): ReactNode {
  return (
    <div className={clsx("fj-steps", `fj-steps--h${level}`)}>
      {Children.map(children, (child) => {
        // A heading from Markdown: MDX's h2/h3 component with an id.
        if (
          !isValidElement<HeadingProps>(child) ||
          typeof child.props.id !== "string"
        ) {
          return child;
        }
        return cloneElement(child as ReactElement<HeadingProps>, {
          children: withoutLeadingNumber(child.props.children),
        });
      })}
    </div>
  );
}
