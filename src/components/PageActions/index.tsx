import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import clsx from "clsx";
import useBaseUrl from "@docusaurus/useBaseUrl";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Icon, { type IconName } from "@site/src/components/Icon";

/**
 * Actions for the page being read, beside its section path: copy it as
 * Markdown, open the Markdown, or hand it to an AI assistant. The Markdown
 * copies are written at build time by src/plugins/markdown-pages.ts.
 */

function markdownPath(permalink: string, root: string): string {
  const path = permalink.replace(/\/$/, "");
  return path === root ? `${root}/index.md` : `${path}.md`;
}

function assistantPrompt(markdownUrl: string): string {
  return `Read ${markdownUrl} so I can ask questions about it.`;
}

type Status = "idle" | "copied" | "failed";

export default function PageActions({
  permalink,
}: {
  permalink: string;
}): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  const root = useBaseUrl("/").replace(/\/$/, "");
  const mdPath = markdownPath(permalink, root);
  // From the site's URL, not the window's: the server-rendered link must
  // match the one in the browser, and an assistant can only read a public
  // address.
  const absoluteMd = new URL(mdPath, siteConfig.url).href;
  const [status, setStatus] = useState<Status>("idle");
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const container = useRef<HTMLDivElement>(null);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  // Close the menu on a click outside it or on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = useCallback(async () => {
    setOpen(false);
    try {
      const response = await fetch(mdPath);
      const isMarkdown =
        response.ok &&
        !response.headers.get("content-type")?.includes("text/html");
      // Without the Markdown file (the dev server has none), the page text.
      const text = isMarkdown
        ? await response.text()
        : (document.querySelector("article .markdown") as HTMLElement | null)
            ?.innerText;
      if (!text) throw new Error("Nothing to copy");
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setStatus("idle"), 2000);
  }, [mdPath]);

  const prompt = encodeURIComponent(assistantPrompt(absoluteMd));

  const items: {
    icon: IconName;
    label: string;
    hint: string;
    href?: string;
    onClick?: () => void;
  }[] = [
    {
      icon: "copy",
      label: "Copy page",
      hint: "As Markdown, for an AI assistant",
      onClick: copy,
    },
    {
      icon: "markdown",
      label: "View as Markdown",
      hint: "The page as plain text",
      href: mdPath,
    },
    {
      icon: "sparkles",
      label: "Open in ChatGPT",
      hint: "Ask questions about this page",
      href: `https://chatgpt.com/?hints=search&q=${prompt}`,
    },
    {
      icon: "sparkles",
      label: "Open in Claude",
      hint: "Ask questions about this page",
      href: `https://claude.ai/new?q=${prompt}`,
    },
  ];

  return (
    <div className="fj-page-actions" ref={container}>
      <button
        type="button"
        className="fj-page-actions__main"
        onClick={copy}
        aria-live="polite"
      >
        <Icon name={status === "copied" ? "check" : "copy"} size={15} />
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Could not copy"
            : "Copy page"}
      </button>
      <button
        type="button"
        className="fj-page-actions__toggle"
        aria-label="More page actions"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="chevronDown" size={15} />
      </button>
      <div
        id={menuId}
        role="menu"
        className={clsx("fj-page-actions__menu", open && "is-open")}
        hidden={!open}
      >
        {items.map((item) => {
          const content = (
            <>
              <span className="fj-page-actions__icon" aria-hidden="true">
                <Icon name={item.icon} size={16} />
              </span>
              <span className="fj-page-actions__text">
                <span className="fj-page-actions__label">
                  {item.label}
                  {item.href?.startsWith("http") && (
                    <Icon
                      name="arrowUpRight"
                      size={13}
                      className="fj-page-actions__external"
                    />
                  )}
                </span>
                <span className="fj-page-actions__hint">{item.hint}</span>
              </span>
            </>
          );
          return item.href ? (
            <a
              key={item.label}
              role="menuitem"
              className="fj-page-actions__item"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              {content}
            </a>
          ) : (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className="fj-page-actions__item"
              onClick={item.onClick}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}
