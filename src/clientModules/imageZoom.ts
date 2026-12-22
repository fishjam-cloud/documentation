import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

/*
 * Images and diagrams in a doc open larger on click, in a modal <dialog>
 * (Escape, a click or the close button shuts it). Images inside links keep
 * being links.
 *
 * From the keyboard: every other image is a button (Enter or Space), and a
 * diagram has an "Enlarge diagram" button that shows when it has focus
 * (src/theme/Mermaid). Closing the dialog returns focus to where it was.
 */

const IMAGE = ".markdown img";
const DIAGRAM = ".markdown .docusaurus-mermaid-container";
const DIAGRAM_BUTTON = ".markdown .fj-diagram__zoom";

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
  // In the dialog it is only an image again, not a button that enlarges.
  copy.removeAttribute("tabindex");
  copy.removeAttribute("role");
  copy.removeAttribute("aria-label");
  copy.style.removeProperty("max-width");
  copy.classList.add("fj-zoom__media");
  content.replaceChildren(copy);

  document.documentElement.classList.add("fj-zoom-open");
  modal.showModal();
}

/** Makes the page's zoomable images buttons, for the keyboard. */
function markImages(): void {
  document.querySelectorAll<HTMLImageElement>(IMAGE).forEach((image) => {
    if (image.closest("a") || image.hasAttribute("tabindex")) return;
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute(
      "aria-label",
      image.alt ? `Enlarge image: ${image.alt}` : "Enlarge image",
    );
  });
}

/** The focused image that Enter or Space should open, if it is one. */
function focusedImage(event: KeyboardEvent): Element | null {
  const { target } = event;
  if (!(target instanceof Element) || event.defaultPrevented) return null;
  if (event.altKey || event.ctrlKey || event.metaKey) return null;
  return target.matches(IMAGE) && !target.closest("a") ? target : null;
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

    // A diagram opens from its button, or from a click anywhere on it but
    // on a link inside it.
    const button = event.target.closest(DIAGRAM_BUTTON);
    const container = button
      ? button.closest(".fj-diagram")?.querySelector(DIAGRAM)
      : !event.target.closest("a") && event.target.closest(DIAGRAM);
    const diagram = container ? container.querySelector("svg") : null;
    if (diagram) open(diagram);
  });

  // As a native button: Enter opens on keydown, Space on keyup (its keydown
  // would scroll the page).
  document.addEventListener("keydown", (event) => {
    const image = focusedImage(event);
    if (!image) return;
    if (event.key === " ") event.preventDefault();
    if (event.key === "Enter" && !event.repeat) {
      event.preventDefault();
      open(image);
    }
  });
  document.addEventListener("keyup", (event) => {
    const image = focusedImage(event);
    if (image && event.key === " ") open(image);
  });
}

export function onRouteDidUpdate(): void {
  dialog?.close();
  markImages();
}
