import React from "react";
import Link from "@docusaurus/Link";
import { CardItem } from "@site/types";
import Icon, { isIconName } from "@site/src/components/Icon";
import { useVersionedLink } from "@site/src/hooks/useVersionedLink";
import styles from "./index.module.css";

/* Link cards on the home pages of older versions. `icon` is an icon name
   (src/components/Icon) or, as older content has it, an emoji. */

function QuickNavigationCard({ item }: { item: CardItem }) {
  const href = useVersionedLink(item.href);
  return (
    <Link className={styles.card} href={href}>
      <span className={styles.icon} aria-hidden="true">
        {isIconName(item.icon) ? (
          <Icon name={item.icon} size={18} />
        ) : (
          item.icon
        )}
      </span>
      <span className={styles.title}>{item.title}</span>
      <Icon className={styles.arrow} name="arrowRight" size={16} />
    </Link>
  );
}

export default function QuickNavigation(props: { items: CardItem[] }) {
  return (
    <nav className={styles.grid} aria-label="Quick links">
      {props.items.map((item) => (
        <QuickNavigationCard key={item.href} item={item} />
      ))}
    </nav>
  );
}
