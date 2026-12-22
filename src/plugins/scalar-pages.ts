import type { LoadContext, Plugin } from "@docusaurus/types";
import { normalizeUrl } from "@docusaurus/utils";

/**
 * A page that shows an OpenAPI reference with Scalar
 * (src/components/ScalarPage).
 *
 * It replaces @scalar/docusaurus, which put the 4.8 MB Scalar script, in its
 * latest version, as a blocking script at the top of every page of the
 * site. Here the page loads a pinned version itself, when it is opened.
 */
export type ScalarPageOptions = {
  id?: string;
  /** The page's path below the site's baseUrl, e.g. "/api/rest". */
  route: string;
  /** The page's <title>. */
  title: string;
  /** Scalar's configuration (https://scalar.com/products/api-references/configuration). */
  configuration: Record<string, unknown>;
};

export default function scalarPages(
  context: LoadContext,
  options: ScalarPageOptions,
): Plugin<ScalarPageOptions> {
  return {
    name: "fishjam-scalar-pages",
    loadContent: () => options,
    contentLoaded({ content, actions }) {
      actions.addRoute({
        path: normalizeUrl([context.siteConfig.baseUrl, content.route]),
        component: "@site/src/components/ScalarPage",
        exact: true,
        // Read by the component from its `route` prop.
        title: content.title,
        configuration: content.configuration,
      });
    },
  };
}
