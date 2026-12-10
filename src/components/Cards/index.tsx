import React, { type ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import Icon, { isIconName } from "@site/src/components/Icon";
import { useVersionedLink } from "@site/src/hooks/useVersionedLink";

/**
 * Link cards in a grid.
 *
 *   <Cards>
 *     <Card title="React quick start" icon="rocket" href="tutorials/react-quick-start">
 *       Join a room and stream video from a React app.
 *     </Card>
 *   </Cards>
 *
 * href: a path without a leading slash is a page of the docs version being
 * read ("tutorials/react-quick-start"); "/..." is a path on the docs site;
 * "https://..." is outside.
 */

export function Cards({
  children,
  cols = 2,
}: {
  children: ReactNode;
  cols?: 1 | 2 | 3 | 4;
}): ReactNode {
  // The wrapper is the size container: `cols` is the most columns the grid
  // shows, and it steps down as the column it sits in gets narrower.
  return (
    <div className="fj-cards-wrap">
      <div className={clsx("fj-cards", `fj-cards--${cols}`)}>{children}</div>
    </div>
  );
}

function useCardHref(href: string): string {
  const versioned = useVersionedLink(href);
  return /^([a-z]+:|\/|#)/i.test(href) ? href : versioned;
}

export function Card({
  title,
  href,
  icon,
  children,
}: {
  title: string;
  href: string;
  icon?: string;
  children?: ReactNode;
}): ReactNode {
  const to = useCardHref(href);
  const external = /^[a-z]+:/i.test(href);

  return (
    <Link to={to} className="fj-card">
      {icon && isIconName(icon) && (
        <span className="fj-card__icon" aria-hidden="true">
          <Icon name={icon} size={18} />
        </span>
      )}
      <span className="fj-card__title">
        {title}
        <Icon
          className="fj-card__arrow"
          name={external ? "arrowUpRight" : "arrowRight"}
          size={16}
          aria-hidden="true"
        />
      </span>
      {children && <span className="fj-card__body">{children}</span>}
    </Link>
  );
}
