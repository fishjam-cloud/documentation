import MDXComponents from "@theme-original/MDXComponents";
import Steps from "@site/src/components/Steps";
import { Card, Cards } from "@site/src/components/Cards";
import PlatformTag from "@site/src/components/PlatformTag";

/* Components every doc can use without importing them. */
export default {
  ...MDXComponents,
  Steps,
  Cards,
  Card,
  PlatformTag,
};
