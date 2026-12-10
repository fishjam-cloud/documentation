import React, { useEffect, useMemo, useRef, type ReactNode } from "react";
import ErrorBoundary from "@docusaurus/ErrorBoundary";
import {
  ErrorBoundaryErrorMessageFallback,
  useColorMode,
} from "@docusaurus/theme-common";
import {
  MermaidContainerClassName,
  useMermaidRenderResult,
} from "@docusaurus/theme-mermaid/client";
import type { Props } from "@theme/Mermaid";
import Icon from "@site/src/components/Icon";

/**
 * Mermaid diagrams in the Fishjam palette, light or dark with the site.
 *
 * Mermaid works out its shades from plain colours, so the diagram reads the
 * design-system palette (--colors-fishjam-*, the same in both modes) when
 * it renders, and picks per mode which colour goes where.
 */

type MermaidConfig = NonNullable<
  Parameters<typeof useMermaidRenderResult>[0]["config"]
>;

const ROLES = {
  light: {
    background: "white",
    node: "blue-20",
    nodeBorder: "blue-60",
    text: "almost-black",
    line: "grey-70",
    secondary: "yellow-20",
    tertiary: "grey-10",
    note: "yellow-20",
    noteBorder: "yellow-60",
    group: "grey-10",
    groupBorder: "grey-40",
    activation: "blue-30",
  },
  dark: {
    background: "grey-100",
    node: "blue-80",
    nodeBorder: "blue-40",
    text: "grey-10",
    line: "grey-60",
    secondary: "grey-80",
    tertiary: "grey-100",
    note: "grey-80",
    noteBorder: "yellow-60",
    group: "almost-black",
    groupBorder: "grey-80",
    activation: "blue-80",
  },
} as const;

/* Used when a token cannot be read (it always can in the browser). */
const FALLBACK: Record<string, string> = {
  white: "#FFFFFF",
  "almost-black": "#090A0B",
  "blue-20": "#E8F6FD",
  "blue-30": "#ADE2FF",
  "blue-40": "#38B5DC",
  "blue-60": "#218BAB",
  "blue-80": "#0A495C",
  "yellow-20": "#FCF6E7",
  "yellow-60": "#FBCC51",
  "grey-10": "#F5F5F5",
  "grey-40": "#D3D2D2",
  "grey-60": "#908F8D",
  "grey-70": "#6E6E6E",
  "grey-80": "#3E3D3C",
  "grey-100": "#221F1C",
};

function token(name: string): string {
  const variable =
    name === "white" ? "--colors-white" : `--colors-fishjam-${name}`;
  const value =
    typeof document === "undefined"
      ? ""
      : getComputedStyle(document.documentElement)
          .getPropertyValue(variable)
          .trim();
  return value || FALLBACK[name];
}

function useFishjamMermaidConfig(): MermaidConfig {
  const { colorMode } = useColorMode();
  return useMemo(() => {
    const role = ROLES[colorMode];
    const c = (key: keyof typeof role) => token(role[key]);
    return {
      startOnLoad: false,
      theme: "base",
      fontFamily: '"DM Sans", sans-serif',
      themeVariables: {
        darkMode: colorMode === "dark",
        fontFamily: '"DM Sans", sans-serif',
        fontSize: "15px",
        background: c("background"),
        primaryColor: c("node"),
        primaryBorderColor: c("nodeBorder"),
        primaryTextColor: c("text"),
        secondaryColor: c("secondary"),
        tertiaryColor: c("tertiary"),
        lineColor: c("line"),
        textColor: c("text"),
        edgeLabelBackground: c("background"),
        clusterBkg: c("group"),
        clusterBorder: c("groupBorder"),
        noteBkgColor: c("note"),
        noteBorderColor: c("noteBorder"),
        noteTextColor: c("text"),
        // Sequence diagrams.
        actorBkg: c("node"),
        actorBorder: c("nodeBorder"),
        actorTextColor: c("text"),
        actorLineColor: c("line"),
        signalColor: c("line"),
        signalTextColor: c("text"),
        labelBoxBkgColor: c("note"),
        labelBoxBorderColor: c("noteBorder"),
        labelTextColor: c("text"),
        loopTextColor: c("text"),
        activationBkgColor: c("activation"),
        activationBorderColor: c("nodeBorder"),
        sequenceNumberColor: c("background"),
      },
    };
  }, [colorMode]);
}

function MermaidRenderResult({
  renderResult,
}: {
  renderResult: NonNullable<ReturnType<typeof useMermaidRenderResult>>;
}): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) renderResult.bindFunctions?.(ref.current);
  }, [renderResult]);
  return (
    <div className="fj-diagram">
      <div
        ref={ref}
        className={MermaidContainerClassName}
        // The SVG that Mermaid rendered from the diagram's source.
        dangerouslySetInnerHTML={{ __html: renderResult.svg }}
      />
      {/* Opens the diagram larger (clientModules/imageZoom.ts); a click on
          the diagram does the same. Shows on hover and keyboard focus. */}
      <button
        type="button"
        className="fj-diagram__zoom"
        aria-label="Enlarge diagram"
      >
        <Icon name="maximize" size={16} />
      </button>
    </div>
  );
}

function MermaidRenderer({ value }: Props): ReactNode {
  const config = useFishjamMermaidConfig();
  const renderResult = useMermaidRenderResult({ text: value, config });
  return renderResult ? (
    <MermaidRenderResult renderResult={renderResult} />
  ) : null;
}

export default function Mermaid(props: Props): ReactNode {
  return (
    <ErrorBoundary
      fallback={(params) => <ErrorBoundaryErrorMessageFallback {...params} />}
    >
      <MermaidRenderer {...props} />
    </ErrorBoundary>
  );
}
