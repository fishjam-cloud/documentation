import fs from "node:fs";
import type {
  NormalizedSidebar,
  NormalizedSidebarItem,
  NormalizedSidebarItemCategory,
  SidebarItemsGeneratorOption,
  SidebarItemsGeneratorVersion,
} from "@docusaurus/plugin-content-docs/src/sidebars/types.js";

/**
 * Builds the docs sidebars (sidebars/docs.ts) from the folders on disk.
 *
 * - A top-level folder (tutorials, how-to, ...) becomes its own category, as
 *   it was when the whole docs folder was one sidebar: its _category_.json
 *   keeps the label, the index page and its slug.
 * - The API folder gets the TypeDoc sidebars of the SDKs.
 * - Neighbouring pages and categories that share
 *   `sidebar_custom_props.group` (or `customProps.group` in a
 *   _category_.json) are put under an unlinked label of that name.
 */

/** Top-level folders that a sidebar lists as a whole. */
const SECTION_DIRS = new Set([
  "tutorials",
  "examples",
  "how-to",
  "integrations",
  "explanation",
  "api",
]);

type InjectedCategory = Omit<NormalizedSidebarItemCategory, "items"> & {
  items: unknown;
};

export const sidebarItemsGenerator: SidebarItemsGeneratorOption = async ({
  defaultSidebarItemsGenerator,
  ...args
}) => {
  const { dirName } = args.item;

  const items = SECTION_DIRS.has(dirName)
    ? // Generate from the docs root, with only this folder's docs, so the
      // folder itself comes out as a category with its own metadata. It
      // heads its pages as a label, so it does not fold.
      (
        await defaultSidebarItemsGenerator({
          ...args,
          docs: args.docs.filter(
            (doc) =>
              doc.sourceDirName === dirName ||
              doc.sourceDirName.startsWith(`${dirName}/`),
          ),
          item: { ...args.item, dirName: "." },
        })
      ).map((item) =>
        item.type === "category"
          ? { ...item, collapsible: false, collapsed: false }
          : item,
      )
    : await defaultSidebarItemsGenerator(args);

  return groupItems(
    describeCategories(injectTypeDocSidebar(args.version, items), args.docs),
  );
};

/** A category card shows the category's description, or "4 items" without
    one. A category whose link is a page borrows that page's description,
    one with a generated index the description of that index. */
function describeCategories(
  items: NormalizedSidebar,
  docs: Parameters<SidebarItemsGeneratorOption>[0]["docs"],
): NormalizedSidebar {
  return items.map((item) => {
    if (item.type !== "category") return item;
    const link = item.link;
    const linked =
      link?.type === "doc" ? docs.find((doc) => doc.id === link.id) : undefined;
    const description =
      link?.type === "generated-index"
        ? link.description
        : typeof linked?.frontMatter.description === "string"
          ? linked.frontMatter.description
          : undefined;
    return {
      ...item,
      description: item.description ?? description,
      items: describeCategories(item.items, docs),
    };
  });
}

function injectTypeDocSidebar(
  version: SidebarItemsGeneratorVersion,
  items: NormalizedSidebar,
): NormalizedSidebar {
  return items.map((item) => {
    if (item.customProps?.id === "generated-api" && item.type === "category") {
      const docs = item.items.filter((element) => element.type === "doc");
      return {
        ...item,
        items: [
          ...buildInjectedApiItems(version),
          restApiGroup(docs),
        ] as NormalizedSidebar,
      };
    }

    return item;
  });
}

/** The REST references, rendered by Scalar outside the docs plugin, after
    the hand-written overview (api/reference.md). */
function restApiGroup(docs: NormalizedSidebarItem[]): NormalizedSidebarItem {
  return {
    type: "category",
    label: "REST APIs",
    collapsible: false,
    collapsed: false,
    className: "fj-sidebar-group",
    items: [
      ...docs.map((doc) => ({ ...doc, label: "Overview" })),
      {
        type: "link",
        label: "Server API",
        href: "/api/rest",
        description: "Rooms, peers, livestreams and recordings over HTTP.",
        customProps: { icon: "api" },
      },
      {
        type: "link",
        label: "Composition API",
        href: "/api/compositions",
        description: "Real-time video compositing: inputs, outputs, renderers.",
        customProps: { icon: "api" },
      },
      {
        type: "link",
        label: "Insights API",
        href: "/api/insights",
        description: "Rooms of the last 60 days and the issues of their peers.",
        customProps: { icon: "api" },
      },
    ],
  };
}

type Package = {
  label: string;
  dir: string;
  group: string;
  icon: string;
  description: string;
};

/* The TypeDoc references, in sidebar order. Packages that a version does not
   have (the media packages ship after 0.28) are left out. */
const PACKAGES: Package[] = [
  {
    label: "React Native SDK",
    dir: "mobile",
    group: "Client SDKs",
    icon: "phone",
    description: "Hooks, components and types of the React Native client.",
  },
  {
    label: "React SDK",
    dir: "web",
    group: "Client SDKs",
    icon: "browser",
    description: "Hooks, components and types of the React client.",
  },
  {
    label: "Video Effects",
    dir: "video-effects",
    group: "Media packages",
    icon: "sparkles",
    description: "Ready-made camera effects, such as background blur.",
  },
  {
    label: "React Native Worklets",
    dir: "react-native-worklets",
    group: "Media packages",
    icon: "layers",
    description: "Frame processing on the camera feed in React Native.",
  },
  {
    label: "Vision Camera Source",
    dir: "vision-camera-source",
    group: "Media packages",
    icon: "video",
    description: "Publish a react-native-vision-camera feed to Fishjam.",
  },
  {
    label: "Custom Video Source",
    dir: "custom-video-source",
    group: "Media packages",
    icon: "plug",
    description: "Publish video frames you produce yourself.",
  },
  {
    label: "Server SDK for JS",
    dir: "server",
    group: "Server SDKs",
    icon: "server",
    description: "Rooms, peers and notifications from Node.js.",
  },
];

function buildInjectedApiItems(version: SidebarItemsGeneratorVersion) {
  const injectedItems: (InjectedCategory | NormalizedSidebarItem)[] = [];

  for (const { label, dir, group, icon, description } of PACKAGES) {
    const sidebarModule = `${version.contentPath}/api/${dir}/typedoc-sidebar.cjs`;
    if (!fs.existsSync(sidebarModule)) continue;
    injectedItems.push({
      type: "category",
      label,
      description,
      customProps: { group, icon },
      link: { type: "doc", id: `api/${dir}/index` },
      items: require(sidebarModule),
    });
  }

  injectedItems.push({
    type: "category",
    label: "Server SDK for Python",
    description: "Rooms, peers and notifications from Python.",
    customProps: { group: "Server SDKs", icon: "server" },
    items: [
      {
        type: "autogenerated",
        dirName: "api/server-python",
      },
    ],
  });

  return injectedItems;
}

function groupOf(item: NormalizedSidebarItem): string | undefined {
  const group = item.customProps?.group;
  return typeof group === "string" && group.length > 0 ? group : undefined;
}

function groupItems(items: NormalizedSidebar): NormalizedSidebar {
  const result: NormalizedSidebar = [];

  for (const item of items) {
    const current =
      item.type === "category"
        ? { ...item, items: groupItems(item.items) }
        : item;
    const group = groupOf(current);
    const previous = result[result.length - 1];

    if (!group) {
      result.push(current);
    } else if (
      previous?.type === "category" &&
      previous.className === "fj-sidebar-group" &&
      previous.label === group
    ) {
      previous.items.push(current);
    } else {
      result.push({
        type: "category",
        label: group,
        collapsible: false,
        collapsed: false,
        className: "fj-sidebar-group",
        items: [current],
      });
    }
  }

  return result;
}
