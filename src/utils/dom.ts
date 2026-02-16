export function focusEnd(el: HTMLElement) {
  el.focus();

  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);

  selection.removeAllRanges();
  selection.addRange(range);
}

export function stopEvent(event: Event) {
  event.preventDefault();
  event.stopPropagation();

  if ("stopImmediatePropagation" in event) {
    (event as Event).stopImmediatePropagation();
  }
}
