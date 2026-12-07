import React, { type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Icon from "@site/src/components/Icon";
import { useVersionedLink } from "@site/src/hooks/useVersionedLink";

/**
 * Pieces of the docs' home page (index.mdx with `landing: true`, laid out
 * by src/theme/DocItem/Layout).
 */

/** A path in the docs version being read, or "#anchor" / a full URL. */
function useLandingHref(href: string): string {
  const versioned = useVersionedLink(href);
  return /^([a-z]+:|\/|#)/i.test(href) ? href : versioned;
}

function Waves(): ReactNode {
  return (
    <svg
      className="fj-hero__waves"
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="fj-hero__wave fj-hero__wave--back"
        d="M0 58c100-24 200-24 300 0s200 24 300 0 200-24 300 0 200 24 300 0v62H0Z"
      />
      <path
        className="fj-hero__wave fj-hero__wave--front"
        d="M0 84c100-20 200-20 300 0s200 20 300 0 200-20 300 0 200 20 300 0v36H0Z"
      />
    </svg>
  );
}

/** The cream band at the top: title, lead and actions, with the koi. */
export function Hero({ children }: { children: ReactNode }): ReactNode {
  const fish = useBaseUrl("/img/landing-fish.svg");
  return (
    <section className="fj-hero">
      <div className="fj-hero__text">{children}</div>
      <div className="fj-hero__art" aria-hidden="true">
        <img src={fish} alt="" width={362} height={285} />
      </div>
      <Waves />
    </section>
  );
}

export function HeroActions({ children }: { children: ReactNode }): ReactNode {
  return <div className="fj-hero__actions">{children}</div>;
}

export function HeroAction({
  href,
  primary = false,
  children,
}: {
  href: string;
  primary?: boolean;
  children: ReactNode;
}): ReactNode {
  const to = useLandingHref(href);
  return (
    <Link
      to={to}
      className={clsx(
        "fj-hero__action",
        primary ? "fj-hero__action--primary" : "fj-hero__action--secondary",
      )}
    >
      {children}
      {primary && <Icon name="arrowRight" size={16} />}
    </Link>
  );
}
