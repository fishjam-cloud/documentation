import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import clsx from "clsx";
import type { Props } from "@theme/MDXComponents/Pre";
import Icon from "@site/src/components/Icon";

/* Code blocks, highlighted at build time by Shiki, render as the Fishjam
   code card: a header with the file name (title="…" in the fence) or the
   language, a copy button, and the code on ink. One-line shell commands
   get a slim card without a header (data-compact). The data-* attributes
   come from src/shiki/transformer-code-meta.ts. */

const LANGUAGE_LABELS: Record<string, string> = {
  ts: "TypeScript",
  typescript: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  javascript: "JavaScript",
  jsx: "JSX",
  py: "Python",
  python: "Python",
  bash: "Terminal",
  sh: "Terminal",
  shell: "Terminal",
  zsh: "Terminal",
  console: "Terminal",
  json: "JSON",
  jsonc: "JSON",
  xml: "XML",
  html: "HTML",
  css: "CSS",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  swift: "Swift",
  kotlin: "Kotlin",
  groovy: "Gradle",
  rb: "Ruby",
  ruby: "Ruby",
  objc: "Objective-C",
  diff: "Diff",
  text: "Text",
  txt: "Text",
  md: "Markdown",
  mdx: "MDX",
  dockerfile: "Dockerfile",
  proto: "Protobuf",
  sql: "SQL",
  go: "Go",
  rust: "Rust",
};

type PreProps = Props & {
  "data-language"?: string;
  "data-title"?: string;
  "data-compact"?: string;
};

/** The text a reader wants on the clipboard: no removed diff lines, no
    twoslash annotations (rendererClassic's .meta-line and .error). */
function codeText(pre: HTMLPreElement): string {
  const code = pre.querySelector("code") ?? pre;
  const clone = code.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll(".line.diff.remove, .meta-line, .error, .error-behind")
    .forEach((line) => line.remove());
  return (clone.textContent ?? "").replace(/\n+$/, "");
}

function CopyButton({
  getText,
}: {
  getText: () => string | undefined;
}): ReactNode {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  const copy = useCallback(() => {
    const text = getText();
    if (text === undefined || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timeout.current);
        timeout.current = window.setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  }, [getText]);

  return (
    <button
      type="button"
      className={clsx("fj-code__copy", copied && "fj-code__copy--copied")}
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy code"}
      title={copied ? "Copied" : "Copy code"}
    >
      <Icon name={copied ? "check" : "copy"} size={16} />
      <span className="fj-code__copy-label" aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

export default function MDXPre(props: PreProps): ReactNode {
  const {
    "data-language": language,
    "data-title": title,
    "data-compact": compact,
    className,
    ...rest
  } = props;
  const preRef = useRef<HTMLPreElement>(null);
  const getText = useCallback(
    () => (preRef.current ? codeText(preRef.current) : undefined),
    [],
  );

  // A <pre> that did not come from a fenced code block.
  if (!language) {
    return <pre className={className} {...rest} />;
  }

  const isCompact = compact === "true";
  const label = title ?? LANGUAGE_LABELS[language] ?? language;

  return (
    <div
      className={clsx(
        "fj-code",
        isCompact && "fj-code--compact",
        title && "fj-code--titled",
      )}
      data-language={language}
    >
      {!isCompact && (
        <div className="fj-code__header">
          <span
            className={clsx("fj-code__title", title && "fj-code__title--file")}
          >
            {label}
          </span>
          <CopyButton getText={getText} />
        </div>
      )}
      <pre
        ref={preRef}
        className={clsx(className, "fj-code__body")}
        {...rest}
      />
      {isCompact && <CopyButton getText={getText} />}
    </div>
  );
}
