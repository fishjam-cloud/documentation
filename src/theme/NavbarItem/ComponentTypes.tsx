import type { ReactNode } from "react";
import ComponentTypes from "@theme-original/NavbarItem/ComponentTypes";
import { NavTabsMenu } from "@site/src/components/NavTabs";

/* A navbar item that lists the section tabs in the mobile menu. On wide
   screens the tabs have a row of their own (Navbar/Content), so the item
   renders nothing there. */
function NavTabsNavbarItem({
  mobile,
  onClick,
}: {
  mobile?: boolean;
  onClick?: () => void;
}): ReactNode {
  return mobile ? <NavTabsMenu onClick={onClick} /> : null;
}

export default {
  ...ComponentTypes,
  "custom-navTabs": NavTabsNavbarItem,
};
