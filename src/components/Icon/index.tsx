import React, { type ReactNode, type SVGProps } from "react";

/* Line icons in the style of fishjam.io's icon set: 24px grid, round 1.75
   strokes in the current colour. Drawn for the docs, no icon library. */

const PATHS = {
  tutorials: (
    <>
      <path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" />
      <path d="M7 11.5v4.25c0 1.25 2.25 2.75 5 2.75s5-1.5 5-2.75V11.5" />
      <path d="M21 9.5v5" />
    </>
  ),
  guides: (
    <>
      <path d="M12 6.5c-1.6-1.2-3.9-1.9-8-1.9v13c4.1 0 6.4.7 8 1.9 1.6-1.2 3.9-1.9 8-1.9v-13c-4.1 0-6.4.7-8 1.9Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  concepts: (
    <>
      <path d="M9 17.5h6" />
      <path d="M10 20.5h4" />
      <path d="M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5Z" />
    </>
  ),
  api: (
    <>
      <path d="m8.5 7.5-4.5 4.5 4.5 4.5" />
      <path d="m15.5 7.5 4.5 4.5-4.5 4.5" />
      <path d="m13.5 5-3 14" />
    </>
  ),
  sparkles: (
    <>
      <path d="M10 3.5c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6Z" />
      <path d="M18 14c.25 1.75 1.25 2.75 3 3-1.75.25-2.75 1.25-3 3-.25-1.75-1.25-2.75-3-3 1.75-.25 2.75-1.25 3-3Z" />
    </>
  ),
  rocket: (
    <>
      <path d="M14.5 4.5c2.5-1 4.5-1 5.5-1 0 1 0 3-1 5.5l-5.5 5.5-4-4 5-6Z" />
      <path d="M10 10 7 9.5 4.5 12l3.5 1" />
      <path d="M14 14l.5 3-2.5 2.5-1-3.5" />
      <path d="M6.5 15.5c-1.5.5-2.5 2-2.5 4 2 0 3.5-1 4-2.5" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <path d="m16 10.5 5-3v9l-5-3" />
    </>
  ),
  broadcast: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6" />
      <path d="M15.8 8.2a5.4 5.4 0 0 1 0 7.6" />
      <path d="M5.4 18.6a9.3 9.3 0 0 1 0-13.2" />
      <path d="M18.6 5.4a9.3 9.3 0 0 1 0 13.2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 4 9 4.5-9 4.5-9-4.5L12 4Z" />
      <path d="m3 12.5 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </>
  ),
  bot: (
    <>
      <rect x="4" y="8" width="16" height="11" rx="3" />
      <path d="M12 8V4.5" />
      <circle cx="12" cy="4" r="0.5" />
      <path d="M9 13v1.5" />
      <path d="M15 13v1.5" />
    </>
  ),
  record: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
    </>
  ),
  server: (
    <>
      <rect x="4" y="4" width="16" height="7" rx="2" />
      <rect x="4" y="13" width="16" height="7" rx="2" />
      <path d="M8 7.5h.01" />
      <path d="M8 16.5h.01" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="3" width="11" height="18" rx="2.5" />
      <path d="M11 17.5h2" />
    </>
  ),
  native: (
    <>
      <rect x="6.5" y="3" width="11" height="18" rx="2.5" />
      <path d="m10.5 9.5-2 2.5 2 2.5" />
      <path d="m13.5 9.5 2 2.5-2 2.5" />
    </>
  ),
  browser: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="M3 9h18" />
      <path d="M6.5 6.75h.01" />
      <path d="M9 6.75h.01" />
    </>
  ),
  terminal: (
    <>
      <path d="m5 7.5 4.5 4.5L5 16.5" />
      <path d="M12 17h7" />
    </>
  ),
  plug: (
    <>
      <path d="M9 3.5v4" />
      <path d="M15 3.5v4" />
      <path d="M6.5 7.5h11V11a5.5 5.5 0 0 1-11 0V7.5Z" />
      <path d="M12 16.5v4" />
    </>
  ),
  github: (
    <path d="M9 19c-4 1.3-4-2-5.5-2.5M14.5 21v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.1 3 5.1 3.3 5.1 3.3a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 3.7 9.7c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowUpRight: (
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
      <path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  markdown: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M6 15V9l2.5 3L11 9v6" />
      <path d="M16.5 9v6" />
      <path d="m14.5 13 2 2 2-2" />
    </>
  ),
  chevronDown: <path d="m6 9.5 6 6 6-6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.4-4.4" />
    </>
  ),
  maximize: (
    <>
      <path d="M14.5 4H20v5.5" />
      <path d="m20 4-6.5 6.5" />
      <path d="M9.5 20H4v-5.5" />
      <path d="m4 20 6.5-6.5" />
    </>
  ),
  thumbUp: (
    <>
      <path d="M7.5 10.5v9" />
      <path d="M15 6.2 14.3 10h4.5a2 2 0 0 1 2 2.4l-1.2 5.5a2 2 0 0 1-2 1.6H5a1.5 1.5 0 0 1-1.5-1.5V12A1.5 1.5 0 0 1 5 10.5h2.5l3.6-6.2a1.6 1.6 0 0 1 2.9.8l1 1.1Z" />
    </>
  ),
  thumbDown: (
    <>
      <path d="M16.5 13.5v-9" />
      <path d="M9 17.8l.7-3.8H5.2a2 2 0 0 1-2-2.4l1.2-5.5a2 2 0 0 1 2-1.6H19a1.5 1.5 0 0 1 1.5 1.5V12a1.5 1.5 0 0 1-1.5 1.5h-2.5l-3.6 6.2a1.6 1.6 0 0 1-2.9-.8l-1-1.1Z" />
    </>
  ),
  page: (
    <>
      <path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8L14 3.5Z" />
      <path d="M14 3.5V8h4.5" />
      <path d="M9 12.5h6" />
      <path d="M9 16h4" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 7.5a2 2 0 0 1 2-2h3.8l2 2.2h7.2a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export const ICON_NAMES = Object.keys(PATHS) as IconName[];

export function isIconName(name: unknown): name is IconName {
  return typeof name === "string" && name in PATHS;
}

type Props = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
};

export default function Icon({ name, size = 20, ...props }: Props): ReactNode {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}
