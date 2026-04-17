export function isTransparent(color: string | null): boolean {
  if (!color || color === "transparent") return true;

  const rgba = color.match(/rgba\(([^)]+)\)/);
  if (!rgba) return false;

  const alpha = Number(rgba[1].split(",")[3]?.trim() ?? "1");
  return alpha === 0;
}

export function getOverlayBackground(article: HTMLElement): string {
  const candidates: Array<Element | null> = [
    article,
    article.closest('[data-testid="cellInnerDiv"]'),
    article.closest('[data-testid="primaryColumn"]'),
    document.body,
    document.documentElement,
  ];

  for (const node of candidates) {
    if (!node) continue;
    const bg = getComputedStyle(node).backgroundColor;
    if (!isTransparent(bg)) return bg;
  }

  return "rgb(0, 0, 0)";
}
