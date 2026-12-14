import React, { type ReactNode } from "react";
import { ThemeClassNames } from "@docusaurus/theme-common";
import isInternalUrl from "@docusaurus/isInternalUrl";
import type { Props } from "@theme/DocCard/Heading/Icon";
import Icon, { isIconName, type IconName } from "@site/src/components/Icon";

/* The tile in front of a doc card's title: a line icon instead of the
   folder and page emoji. A page or category picks one with
   sidebar_custom_props.icon (customProps.icon in _category_.json). */

function iconFor(item: Props["item"]): IconName {
  const chosen = item.customProps?.icon;
  if (isIconName(chosen)) return chosen;
  if (item.type === "category") return "folder";
  if (item.type === "link" && !isInternalUrl(item.href)) return "arrowUpRight";
  return "page";
}

export default function DocCardHeadingIcon({ item }: Props): ReactNode {
  return (
    <span className={ThemeClassNames.docs.docCard.icon} aria-hidden="true">
      <Icon name={iconFor(item)} size={18} />
    </span>
  );
}
