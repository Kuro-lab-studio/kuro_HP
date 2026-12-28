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


// 日本語が単語の途中で折り返されないように、文節の切れ目だけで改行できるようにする
(() => {
  if (!window.Intl || !Intl.Segmenter) return; // 未対応ブラウザでは通常の折り返し
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  const japanese = /[ぁ-んァ-ヶ一-龠]/;

  const phrases = (text) => {
    const list = [];
    for (const { segment } of segmenter.segment(text)) {
      const prev = list[list.length - 1];
      const join = prev !== undefined && (
        /^[、。，．！？!?）」』】・…ー]+$/.test(segment) ||
        /[（「『【]$/.test(prev) ||
        (/^[ぁ-ん]+$/.test(segment) && !/^[おご]$/.test(segment) && !/[\s、。！？）」・／/｜]$/.test(prev)) ||
        (/^[者性力中化的等費用先版名]$/.test(segment) && /[一-龠]$/.test(prev)) ||
        /^[おご非未無再各]$/.test(prev)
      );
      if (join) list[list.length - 1] += segment;
      else list.push(segment);
    }
    return list;
  };

  const apply = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent || !japanese.test(node.textContent)) continue;
      if (parent.closest("script,style,textarea,select,.band")) continue;
      // flex・gridの直下は分割すると配置が崩れるので対象外
      if (/flex|grid/.test(getComputedStyle(parent).display)) continue;
      const parts = phrases(node.textContent);
      parent.classList.add("jp-wrap");
      if (parts.length < 2) continue;
      const fragment = document.createDocumentFragment();
      parts.forEach((part, i) => {
        if (i) fragment.append(document.createElement("wbr"));
        fragment.append(part);
      });
      node.replaceWith(fragment);
    }
  };

  apply(document.body);

  // あとから書き換わる文章（今日のひらめきなど）にも適用する
  const prompt = document.querySelector(".idea-prompt");
  if (prompt) {
    const observer = new MutationObserver(() => {
      observer.disconnect();
      apply(prompt);
      observer.observe(prompt, { childList: true });
    });
    observer.observe(prompt, { childList: true });
  }
})();
