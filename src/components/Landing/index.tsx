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

const WAVES = {
  back: "M0 58c100-24 200-24 300 0s200 24 300 0 200-24 300 0 200 24 300 0v62H0Z",
  front:
    "M0 84c100-20 200-20 300 0s200 20 300 0 200-20 300 0 200 20 300 0v36H0Z",
};

/** One of the two waves; they are separate layers so the jar can sit between them. */
function Wave({ layer }: { layer: keyof typeof WAVES }): ReactNode {
  return (
    <svg
      className={`fj-hero__waves fj-hero__waves--${layer}`}
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={`fj-hero__wave fj-hero__wave--${layer}`}
        d={WAVES[layer]}
      />
    </svg>
  );
}

/**
 * The cream band at the top: title, lead and actions, with fishjam.io's
 * striped fish and its jar (illustrations from the site's home hero).
 */
export function Hero({ children }: { children: ReactNode }): ReactNode {
  const fish = useBaseUrl("/img/fish.svg");
  const jar = useBaseUrl("/img/jar.svg");
  return (
    <section className="fj-hero">
      <Wave layer="back" />
      <img
        className="fj-hero__jar"
        src={jar}
        alt=""
        width={267}
        height={323}
        aria-hidden="true"
      />
      <Wave layer="front" />
      <div className="fj-hero__text">{children}</div>
      <div className="fj-hero__art" aria-hidden="true">
        <img src={fish} alt="" width={332} height={347} />
      </div>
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
