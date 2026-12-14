import React, { type ReactNode } from "react";
import DocCardList from "@theme-original/DocCardList";
import type { Props } from "@theme/DocCardList";
import type {
  PropSidebarItem,
  PropSidebarItemCategory,
} from "@docusaurus/plugin-content-docs";
import { useCurrentSidebarSiblings } from "@docusaurus/plugin-content-docs/client";

/* The sidebar generator (sidebars/generator.ts) puts pages that share a
   `group` into an unlinked category with this class. A card for such a
   category would only say "4 items", so a card list shows each group as a
   titled section of cards instead. */
const GROUP_CLASS = "fj-sidebar-group";

function isGroup(item: PropSidebarItem): item is PropSidebarItemCategory {
  return item.type === "category" && item.className === GROUP_CLASS;
}

type Block =
  | { kind: "cards"; items: PropSidebarItem[] }
  | { kind: "group"; group: PropSidebarItemCategory };

function toBlocks(items: PropSidebarItem[]): Block[] {
  const blocks: Block[] = [];
  for (const item of items) {
    const last = blocks[blocks.length - 1];
    if (isGroup(item)) {
      blocks.push({ kind: "group", group: item });
    } else if (last?.kind === "cards") {
      last.items.push(item);
    } else {
      blocks.push({ kind: "cards", items: [item] });
    }
  }
  return blocks;
}

function GroupedCardList({
  items,
  className,
}: {
  items: PropSidebarItem[];
  className?: string;
}): ReactNode {
  if (!items.some(isGroup)) {
    return <DocCardList items={items} className={className} />;
  }
  return (
    <div className="fj-card-groups">
      {toBlocks(items).map((block, index) =>
        block.kind === "cards" ? (
          <DocCardList key={index} items={block.items} className={className} />
        ) : (
          <section key={index} className="fj-card-group">
            <h2 className="fj-card-group__title">{block.group.label}</h2>
            <DocCardList items={block.group.items} className={className} />
          </section>
        ),
      )}
    </div>
  );
}

function CurrentCategoryCardList({
  className,
}: {
  className?: string;
}): ReactNode {
  const items = useCurrentSidebarSiblings();
  return <GroupedCardList items={items} className={className} />;
}

export default function DocCardListWrapper({
  items,
  className,
}: Props): ReactNode {
  return items ? (
    <GroupedCardList items={items} className={className} />
  ) : (
    <CurrentCategoryCardList className={className} />
  );
}
