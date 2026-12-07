import React, { type ReactNode } from "react";
import DocBreadcrumbs from "@theme-original/DocBreadcrumbs";
import type DocBreadcrumbsType from "@theme/DocBreadcrumbs";
import type { WrapperProps } from "@docusaurus/types";
import { useActiveDocContext } from "@docusaurus/plugin-content-docs/client";
import PageActions from "@site/src/components/PageActions";

type Props = WrapperProps<typeof DocBreadcrumbsType>;

/* The section path above a doc's title, with the page actions at its end.
   Category index pages (not docs) get the path only. */
export default function DocBreadcrumbsWrapper(props: Props): ReactNode {
  const { activeDoc } = useActiveDocContext(undefined);

  return (
    <div className="fj-doc-header">
      <DocBreadcrumbs {...props} />
      {activeDoc && <PageActions permalink={activeDoc.path} />}
    </div>
  );
}
