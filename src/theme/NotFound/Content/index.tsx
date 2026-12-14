import React, { type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Heading from "@theme/Heading";
import type { Props } from "@theme/NotFound/Content";
import Icon, { type IconName } from "@site/src/components/Icon";

/* The 404 page: fishjam.io's lost fish (the site's own 404 art), a way to
   search, and the main sections. */

const SECTIONS: { label: string; path: string; icon: IconName }[] = [
  { label: "Tutorials", path: "/tutorials", icon: "tutorials" },
  { label: "Guides", path: "/how-to", icon: "guides" },
  { label: "Concepts", path: "/explanation", icon: "concepts" },
  { label: "API reference", path: "/api", icon: "api" },
];

function openSearch(): void {
  document.querySelector<HTMLButtonElement>(".DocSearch-Button")?.click();
}

export default function NotFoundContent({ className }: Props): ReactNode {
  const fish = useBaseUrl("/img/fish-404.webp");

  return (
    <main className={clsx("container fj-not-found", className)}>
      <img
        className="fj-not-found__art"
        src={fish}
        alt=""
        width={1118}
        height={948}
      />
      <p className="fj-not-found__code">404</p>
      <Heading as="h1" className="fj-not-found__title">
        This page swam away
      </Heading>
      <p className="fj-not-found__text">
        It may have moved when the docs were reorganized. Search for it, or
        start from one of the sections below.
      </p>
      <div className="fj-not-found__actions">
        <button
          type="button"
          className="fj-hero__action fj-hero__action--primary"
          onClick={openSearch}
        >
          <Icon name="search" size={16} />
          Search the docs
        </button>
        <Link to="/" className="fj-hero__action fj-hero__action--secondary">
          Docs home
        </Link>
      </div>
      <nav className="fj-not-found__sections" aria-label="Sections">
        {SECTIONS.map((section) => (
          <Link
            key={section.path}
            to={section.path}
            className="fj-not-found__section"
          >
            <Icon name={section.icon} size={16} />
            {section.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
