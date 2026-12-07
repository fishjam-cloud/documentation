import React, { type ReactNode } from "react";
import clsx from "clsx";
import { ThemeClassNames } from "@docusaurus/theme-common";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import TagsListInline from "@theme/TagsListInline";
import EditThisPage from "@theme/EditThisPage";
import LastUpdated from "@theme/LastUpdated";
import PageFeedback from "@site/src/components/PageFeedback";

/* The end of a doc page: "Was this page helpful?" and the edit link on one
   row, tags (if any) above. */
export default function DocItemFooter(): ReactNode {
  const { metadata } = useDoc();
  const { editUrl, lastUpdatedAt, lastUpdatedBy, tags, permalink, title } =
    metadata;

  return (
    <footer className={clsx(ThemeClassNames.docs.docFooter, "fj-doc-footer")}>
      {tags.length > 0 && (
        <div className={ThemeClassNames.docs.docFooterTagsRow}>
          <TagsListInline tags={tags} />
        </div>
      )}
      <div
        className={clsx(
          "fj-doc-footer__row",
          ThemeClassNames.docs.docFooterEditMetaRow,
        )}
      >
        {/* A new page asks again. */}
        <PageFeedback key={permalink} title={title} />
        {(editUrl || lastUpdatedAt || lastUpdatedBy) && (
          <div className="fj-doc-footer__meta">
            {editUrl && <EditThisPage editUrl={editUrl} />}
            {(lastUpdatedAt || lastUpdatedBy) && (
              <LastUpdated
                lastUpdatedAt={lastUpdatedAt}
                lastUpdatedBy={lastUpdatedBy}
              />
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
