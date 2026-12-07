import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

/*
 * Images and diagrams in a doc open larger on click, in a modal <dialog>
 * (Escape, a click or the close button shuts it). Images inside links keep
 * being links.
 */

const IMAGE = ".markdown img";
const DIAGRAM = ".markdown .docusaurus-mermaid-container";

let dialog: HTMLDialogElement | null = null;

function getDialog(): HTMLDialogElement {
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.className = "fj-zoom";
  dialog.setAttribute("aria-label", "Enlarged image");

  const close = document.createElement("button");
  close.type = "button";
  close.className = "fj-zoom__close";
  close.setAttribute("aria-label", "Close");
  close.innerHTML =
    '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const content = document.createElement("div");
  content.className = "fj-zoom__content";

  dialog.append(close, content);
  // Any click closes it: the backdrop, the image, the button.
  dialog.addEventListener("click", () => dialog?.close());
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("fj-zoom-open");
    content.replaceChildren();
  });
  document.body.appendChild(dialog);
  return dialog;
}

function open(node: Element): void {
  const modal = getDialog();
  const content = modal.querySelector(".fj-zoom__content");
  if (!content) return;

  const copy = node.cloneNode(true) as HTMLElement | SVGElement;
  copy.removeAttribute("width");
  copy.removeAttribute("height");
  copy.removeAttribute("loading");
  copy.style.removeProperty("max-width");
  copy.classList.add("fj-zoom__media");
  content.replaceChildren(copy);

  document.documentElement.classList.add("fj-zoom-open");
  modal.showModal();
}

if (ExecutionEnvironment.canUseDOM) {
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;

    const image = event.target.closest(IMAGE);
    if (image && !image.closest("a")) {
      open(image);
      return;
    }

    const diagram = event.target.closest(DIAGRAM)?.querySelector("svg");
    if (diagram && !event.target.closest("a")) open(diagram);
  });
}

export function onRouteDidUpdate(): void {
  dialog?.close();
}
