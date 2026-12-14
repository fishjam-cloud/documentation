import React, { type ReactNode } from "react";
import DocItemLayout from "@theme-original/DocItem/Layout";
import type DocItemLayoutType from "@theme/DocItem/Layout";
import type { WrapperProps } from "@docusaurus/types";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import ContentVisibility from "@theme/ContentVisibility";
import DocVersionBanner from "@theme/DocVersionBanner";
import DocItemContent from "@theme/DocItem/Content";

type Props = WrapperProps<typeof DocItemLayoutType>;

/* A doc with `landing: true` in its front matter (the docs' home page) is
   laid out wide, without the section path, page actions, table of contents
   or prev/next. Every other doc keeps the usual layout. */
export default function DocItemLayoutWrapper(props: Props): ReactNode {
  const { frontMatter, metadata } = useDoc();
  const isLanding = (frontMatter as { landing?: boolean }).landing === true;

  if (!isLanding) {
    return <DocItemLayout {...props} />;
  }

  return (
    <div className="fj-landing">
      <ContentVisibility metadata={metadata} />
      <DocVersionBanner />
      <article>
        <DocItemContent>{props.children}</DocItemContent>
      </article>
    </div>
  );
}
