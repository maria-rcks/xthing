export function parseCountInput(value: string): number | null {
  const normalized = value.trim().replace(/,/g, "").toUpperCase();
  if (!normalized) return null;

  const match = normalized.match(/([\d]*\.?[\d]+)\s*([KMB])?/);
  if (!match) return null;

  const base = Number(match[1]);
  if (!Number.isFinite(base)) return null;

  const suffix = match[2] || "";
  if (suffix === "K") return base * 1_000;
  if (suffix === "M") return base * 1_000_000;
  if (suffix === "B") return base * 1_000_000_000;
  return base;
}

export function formatCompactCount(value: number): string {
  if (value < 1_000) return `${Math.round(value)}`;
  if (value < 100_000) return `${(value / 1_000).toFixed(1).replace(/\\.0$/, "")}K`;
  if (value < 1_000_000) return `${Math.round(value / 1_000)}K`;
  if (value < 1_000_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\\.0$/, "")}M`;
  return `${(value / 1_000_000_000).toFixed(1).replace(/\\.0$/, "")}B`;
}

export function updateCountAria(control: HTMLElement, countText: string) {
  const aria = control.getAttribute("aria-label");
  if (!aria) return;

  if (/^[\d,.]+(?:[KMB])?/i.test(aria)) {
    control.setAttribute("aria-label", aria.replace(/^[\d,.]+(?:[KMB])?/i, countText));
    return;
  }

  control.setAttribute("aria-label", `${countText} ${aria}`);
}
