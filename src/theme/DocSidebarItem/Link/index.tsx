import React, { type ReactNode } from "react";
import clsx from "clsx";
import Link from "@theme-original/DocSidebarItem/Link";
import type LinkType from "@theme/DocSidebarItem/Link";
import type { WrapperProps } from "@docusaurus/types";

type Props = WrapperProps<typeof LinkType>;

/* A page that applies to one platform says so with a small tag after its
   label, set in its front matter: `sidebar_custom_props: { platform: mobile }`
   (or `web`). The tag is drawn by CSS from the class added here. */
export default function LinkWrapper(props: Props): ReactNode {
  const platform = props.item.customProps?.platform;

  if (platform !== "web" && platform !== "mobile") {
    return <Link {...props} />;
  }

  return (
    <Link
      {...props}
      item={{
        ...props.item,
        className: clsx(
          props.item.className,
          "fj-sidebar-platform",
          `fj-sidebar-platform--${platform}`,
        ),
      }}
    />
  );
}
