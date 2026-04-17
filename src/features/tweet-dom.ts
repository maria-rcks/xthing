export function removeRelevantControl(clone: HTMLElement) {
  clone.querySelectorAll('button[aria-haspopup="menu"]').forEach((btn) => {
    const label = (btn.textContent || "").trim().toLowerCase();
    if (!label.includes("relevant") && !label.includes("most relevant")) return;

    const container = btn.closest(".r-6gpygo") || btn.closest(".r-1awozwy");
    if (container) {
      (container as HTMLElement).remove();
    } else {
      (btn as HTMLElement).remove();
    }
  });
}

export function getDisplayNameSpanFromUserName(userName: Element | null): HTMLElement | null {
  if (!userName) return null;

  const spans = Array.from(userName.querySelectorAll("span"));
  return (
    (spans.find((s) => {
      const txt = (s.textContent || "").trim();
      return Boolean(txt) && !txt.startsWith("@") && txt !== "·";
    }) as HTMLElement | undefined) || null
  );
}

export function getHandleSpanFromUserName(userName: Element | null): HTMLElement | null {
  if (!userName) return null;

  const spans = Array.from(userName.querySelectorAll("span"));
  return (
    (spans.find((s) => {
      const txt = (s.textContent || "").trim();
      return txt.startsWith("@");
    }) as HTMLElement | undefined) || null
  );
}

export function getDisplayNameSpan(clone: HTMLElement): HTMLElement | null {
  return getDisplayNameSpanFromUserName(clone.querySelector('[data-testid="User-Name"]'));
}

export function getHandleSpan(clone: HTMLElement): HTMLElement | null {
  return getHandleSpanFromUserName(clone.querySelector('[data-testid="User-Name"]'));
}

export function getDateNode(clone: HTMLElement): HTMLElement | null {
  return (clone.querySelector("time") as HTMLElement | null) || null;
}
