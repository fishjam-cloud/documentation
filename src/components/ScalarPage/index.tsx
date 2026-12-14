import React, { useEffect, useRef, useState, type ReactNode } from "react";
import Layout from "@theme/Layout";
import { useColorMode } from "@docusaurus/theme-common";

/**
 * An OpenAPI reference rendered by Scalar, for the pages that
 * src/plugins/scalar-pages.ts adds. The Scalar script is loaded here, once,
 * the first time such a page opens; other pages never load it.
 *
 * To update Scalar, change SCALAR_VERSION and check the three API pages in
 * both colour modes.
 */
const SCALAR_VERSION = "1.87.0";
const SCALAR_SRC = `https://cdn.jsdelivr.net/npm/@scalar/api-reference@${SCALAR_VERSION}/dist/browser/standalone.js`;

type Configuration = Record<string, unknown>;

type ScalarInstance = {
  updateConfiguration(configuration: Configuration): void;
  destroy(): void;
};

declare global {
  interface Window {
    Scalar?: {
      createApiReference(
        element: Element,
        configuration: Configuration,
      ): ScalarInstance;
    };
  }
}

let scalarScript: Promise<void> | undefined;

function loadScalar(): Promise<void> {
  if (window.Scalar) return Promise.resolve();
  scalarScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCALAR_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      // Let a later visit try again.
      scalarScript = undefined;
      script.remove();
      reject(new Error(`Could not load ${SCALAR_SRC}`));
    };
    document.head.appendChild(script);
  });
  return scalarScript;
}

function withSiteSettings(
  configuration: Configuration,
  colorMode: "light" | "dark",
): Configuration {
  return {
    ...configuration,
    // The site's navbar switches the colour mode; Scalar follows it.
    hideDarkModeToggle: true,
    forceDarkModeState: colorMode,
    showDeveloperTools: "never",
    _integration: "docusaurus",
  };
}

/** The OpenAPI file of the page, offered when Scalar cannot load. */
function specUrlOf(configuration: Configuration): string | undefined {
  if (typeof configuration.url === "string") return configuration.url;
  const sources = configuration.sources;
  if (Array.isArray(sources) && typeof sources[0]?.url === "string") {
    return sources[0].url;
  }
  return undefined;
}

function Reference({
  configuration,
}: {
  configuration: Configuration;
}): ReactNode {
  const { colorMode } = useColorMode();
  const mount = useRef<HTMLDivElement>(null);
  const instance = useRef<ScalarInstance | undefined>(undefined);
  const latestColorMode = useRef(colorMode);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  latestColorMode.current = colorMode;

  useEffect(() => {
    let cancelled = false;
    loadScalar().then(
      () => {
        if (cancelled || !mount.current || !window.Scalar) return;
        instance.current = window.Scalar.createApiReference(
          mount.current,
          withSiteSettings(configuration, latestColorMode.current),
        );
        setStatus("ready");
      },
      () => {
        if (!cancelled) setStatus("failed");
      },
    );
    return () => {
      cancelled = true;
      instance.current?.destroy();
      instance.current = undefined;
    };
  }, [configuration]);

  useEffect(() => {
    instance.current?.updateConfiguration(
      withSiteSettings(configuration, colorMode),
    );
  }, [configuration, colorMode]);

  const specUrl = specUrlOf(configuration);

  return (
    <div className="fj-scalar">
      {status === "loading" && (
        <p className="fj-scalar__status" role="status">
          Loading the API reference…
        </p>
      )}
      {status === "failed" && (
        <p className="fj-scalar__status" role="alert">
          The API reference did not load. Check your connection and reload the
          page
          {specUrl && (
            <>
              , or read the <a href={specUrl}>OpenAPI file</a>
            </>
          )}
          .
        </p>
      )}
      {/* Scalar renders into this element; React leaves it empty. */}
      <div ref={mount} />
    </div>
  );
}

export default function ScalarPage({
  route,
}: {
  route: { title: string; configuration: Configuration };
}): ReactNode {
  return (
    <Layout title={route.title}>
      <Reference configuration={route.configuration} />
    </Layout>
  );
}
