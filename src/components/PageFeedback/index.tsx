import React, { useState, type ReactNode } from "react";
import { useLocation } from "@docusaurus/router";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Icon from "@site/src/components/Icon";

/**
 * "Was this page helpful?" at the end of a doc page.
 *
 * An answer goes to Google Tag Manager as a `docs_page_feedback` event
 * (feedback: "yes" or "no", page_path); it reaches analytics once a GTM
 * trigger forwards it. A "no" also offers a GitHub issue about the page.
 */

type Answer = "yes" | "no";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const ISSUES_URL = "https://github.com/fishjam-cloud/documentation/issues/new";

export default function PageFeedback({ title }: { title: string }): ReactNode {
  const { pathname } = useLocation();
  const { siteConfig } = useDocusaurusContext();
  const [answer, setAnswer] = useState<Answer | null>(null);

  const send = (value: Answer) => {
    setAnswer(value);
    window.dataLayer ??= [];
    window.dataLayer.push({
      event: "docs_page_feedback",
      feedback: value,
      page_path: pathname,
    });
  };

  if (answer) {
    const issue = `${ISSUES_URL}?${new URLSearchParams({
      title: `Docs feedback: ${title}`,
      body: `Page: ${siteConfig.url}${pathname}\n\nWhat was missing or unclear?\n`,
    })}`;
    return (
      <p className="fj-feedback" role="status">
        Thanks for letting us know.
        {answer === "no" && (
          <>
            {" "}
            <a href={issue} target="_blank" rel="noopener noreferrer">
              Tell us what was missing
            </a>
          </>
        )}
      </p>
    );
  }

  return (
    <div className="fj-feedback" role="group" aria-labelledby="fj-feedback">
      <span id="fj-feedback" className="fj-feedback__question">
        Was this page helpful?
      </span>
      <button
        type="button"
        className="fj-feedback__button"
        onClick={() => send("yes")}
      >
        <Icon name="thumbUp" size={15} />
        Yes
      </button>
      <button
        type="button"
        className="fj-feedback__button"
        onClick={() => send("no")}
      >
        <Icon name="thumbDown" size={15} />
        No
      </button>
    </div>
  );
}
