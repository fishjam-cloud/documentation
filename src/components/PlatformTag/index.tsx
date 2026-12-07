import React, { type ReactNode } from "react";
import clsx from "clsx";

/** Which platform a page or a section is for: <PlatformTag platform="mobile" />. */

const LABELS = {
  web: "Web",
  mobile: "Mobile",
} as const;

export type Platform = keyof typeof LABELS;

export function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && value in LABELS;
}

export default function PlatformTag({
  platform,
  className,
}: {
  platform: Platform;
  className?: string;
}): ReactNode {
  return (
    <span
      className={clsx(
        "fj-platform-tag",
        `fj-platform-tag--${platform}`,
        className,
      )}
    >
      {LABELS[platform]}
    </span>
  );
}
