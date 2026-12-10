import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

/*
 * Type information in code blocks. Twoslash (see docusaurus.config.ts) wraps
 * every identifier it knows in <data-lsp lsp="type text">. This shows that
 * text in a tooltip when a reader points at the identifier, or taps it.
 * The tooltip is fixed to the viewport, so a code card that scrolls
 * sideways does not clip it.
 */

const SELECTOR = ".fj-code data-lsp[lsp]";
const GAP = 6;
const MARGIN = 8;

let tooltip: HTMLDivElement | null = null;
let target: Element | null = null;

function getTooltip(): HTMLDivElement {
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.className = "fj-type-tip";
    tooltip.id = "fj-type-tip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.hidden = true;
    document.body.appendChild(tooltip);
  }
  return tooltip;
}

function show(element: Element): void {
  const text = element.getAttribute("lsp")?.trim();
  if (!text) return;

  const tip = getTooltip();
  target?.removeAttribute("aria-describedby");
  target = element;
  element.setAttribute("aria-describedby", tip.id);

  tip.textContent = text;
  tip.hidden = false;
  tip.style.left = "0px";
  tip.style.top = "0px";

  const anchor = element.getBoundingClientRect();
  const box = tip.getBoundingClientRect();
  const above = anchor.top - box.height - GAP;
  const top =
    above >= MARGIN
      ? above
      : Math.min(anchor.bottom + GAP, window.innerHeight - box.height - MARGIN);
  const left = Math.max(
    MARGIN,
    Math.min(anchor.left, window.innerWidth - box.width - MARGIN),
  );
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

function hide(): void {
  target?.removeAttribute("aria-describedby");
  target = null;
  if (tooltip) tooltip.hidden = true;
}

function closestToken(node: EventTarget | null): Element | null {
  return node instanceof Element ? node.closest(SELECTOR) : null;
}

if (ExecutionEnvironment.canUseDOM) {
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const token = closestToken(event.target);
    if (token && token !== target) show(token);
  });

  document.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch" || !target) return;
    const next = closestToken(event.relatedTarget);
    if (next !== target) hide();
  });

  // Touch: a tap on an identifier shows its type, a tap elsewhere hides it.
  document.addEventListener("click", (event) => {
    const token = closestToken(event.target);
    if (token && token !== target) show(token);
    else if (!token) hide();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });

  window.addEventListener("scroll", hide, { capture: true, passive: true });
  window.addEventListener("resize", hide, { passive: true });
}

export function onRouteDidUpdate(): void {
  hide();
}
