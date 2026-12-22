import React, { type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import {
  useActiveVersion,
  useLatestVersion,
} from "@docusaurus/plugin-content-docs/client";
import Icon, { type IconName } from "@site/src/components/Icon";

/* The sections of the docs, shown as a row of tabs under the navbar and as
   the first block of the mobile menu. Each tab owns a sidebar (see
   sidebars/docs.ts) and is active on every page under its folders. Paths are
   relative to the docs version being read, so the tabs of an older version
   stay in that version. */

type NavTab = {
  label: string;
  icon: IconName;
  /** Where the tab leads, relative to the version root. */
  path: string;
  /** Pages it is active on, relative to the version root. */
  match: RegExp;
  accent?: boolean;
};

const NAV_TABS: NavTab[] = [
  {
    label: "Tutorials",
    icon: "tutorials",
    path: "tutorials",
    match: /^(tutorials|examples)(\/|$)/,
  },
  {
    label: "Guides",
    icon: "guides",
    path: "how-to",
    // Category pages without a slug of their own live under /category; all
    // of them are how-to or integration groups.
    match: /^(how-to|integrations|category)(\/|$)/,
  },
  {
    label: "Concepts",
    icon: "concepts",
    path: "explanation",
    match: /^explanation(\/|$)/,
  },
  {
    label: "API reference",
    icon: "api",
    path: "api",
    match: /^api(\/|$)/,
  },
  {
    label: "Build with AI",
    icon: "sparkles",
    path: "ai-skill",
    match: /^ai-skill(\/|$)/,
    accent: true,
  },
];

export type ResolvedNavTab = NavTab & { to: string; isActive: boolean };

export function useNavTabs(): ResolvedNavTab[] {
  const { pathname } = useLocation();
  const activeVersion = useActiveVersion(undefined);
  const latestVersion = useLatestVersion(undefined);
  const root = (activeVersion ?? latestVersion).path.replace(/\/$/, "");
  const relative = pathname.startsWith(root)
    ? pathname.slice(root.length).replace(/^\/+/, "")
    : "";

  return NAV_TABS.map((tab) => ({
    ...tab,
    to: `${root}/${tab.path}`,
    isActive: tab.match.test(relative),
  }));
}

/** The row of tabs under the navbar, from 997px up. */
export function NavTabsBar(): ReactNode {
  const tabs = useNavTabs();

  return (
    <div className="fj-navtabs">
      <ul className="fj-navtabs__list">
        {tabs.map((tab) => (
          <li key={tab.path}>
            <Link
              to={tab.to}
              className={clsx(
                "fj-navtabs__link",
                tab.isActive && "fj-navtabs__link--active",
                tab.accent && "fj-navtabs__link--accent",
              )}
              aria-current={tab.isActive ? "page" : undefined}
            >
              <Icon name={tab.icon} size={16} />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The same tabs as entries of the mobile menu. */
export function NavTabsMenu({ onClick }: { onClick?: () => void }): ReactNode {
  const tabs = useNavTabs();

  return (
    <>
      {tabs.map((tab) => (
        <li key={tab.path} className="menu__list-item fj-navtabs-menu__item">
          <Link
            to={tab.to}
            onClick={onClick}
            className={clsx(
              "menu__link",
              tab.isActive && "menu__link--active",
              tab.accent && "fj-navtabs-menu__link--accent",
            )}
            aria-current={tab.isActive ? "page" : undefined}
          >
            <Icon name={tab.icon} size={18} />
            {tab.label}
          </Link>
        </li>
      ))}
    </>
  );
}
