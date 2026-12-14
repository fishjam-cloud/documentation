import React, { type ReactNode } from "react";
import clsx from "clsx";
import ColorModeToggle from "@theme-original/ColorModeToggle";
import type ColorModeToggleType from "@theme/ColorModeToggle";
import type { WrapperProps } from "@docusaurus/types";

type Props = WrapperProps<typeof ColorModeToggleType>;

/* A stable class for the light/dark toggle, styled in src/css/shell.css. */
export default function ColorModeToggleWrapper(props: Props): ReactNode {
  return (
    <ColorModeToggle
      {...props}
      className={clsx(props.className, "fj-color-toggle")}
    />
  );
}
