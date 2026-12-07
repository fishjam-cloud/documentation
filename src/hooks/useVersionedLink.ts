import {
  useDocsVersion,
  useVersions,
} from "@docusaurus/plugin-content-docs/client";

/**
 * A link into the docs version being read: `useVersionedLink("tutorials")`
 * gives /docs/tutorials in the latest version and /docs/0.31.0/tutorials in
 * 0.31.0. For use inside docs (it needs the version of the current doc).
 */
export function useVersionedLink(link: string): string {
  const { version } = useDocsVersion();
  const versions = useVersions(undefined);
  const root = (
    versions.find((candidate) => candidate.name === version) ??
    versions.find((candidate) => candidate.isLast)
  ).path.replace(/\/$/, "");

  return `${root}/${link.replace(/^\//, "")}`;
}
