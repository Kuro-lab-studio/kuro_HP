const pageTransitionDuration = 350;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

document.addEventListener("click", event => {
  if (
    reducedMotionQuery.matches ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  ) return;

  const link = event.target.closest("a[href]");
  if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

  const destination = new URL(link.href, window.location.href);
  if (
    destination.origin !== window.location.origin ||
    (destination.pathname === window.location.pathname && destination.search === window.location.search)
  ) return;

  event.preventDefault();
  document.body.classList.add("page-leaving");
  window.setTimeout(() => window.location.assign(destination.href), pageTransitionDuration);
});

window.addEventListener("pageshow", () => {
  document.body.classList.remove("page-leaving");
});
