export function formatTwitterDate(date: Date): string {
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  const day = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);

  return `${time} · ${day}`;
}

export function toDateTimeLocalValue(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  const hh = `${date.getHours()}`.padStart(2, "0");
  const mm = `${date.getMinutes()}`.padStart(2, "0");
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function parseDateFromNode(dateNode: HTMLElement): Date {
  const iso = dateNode.getAttribute("datetime");
  if (iso) {
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  const txt = (dateNode.textContent || "").trim();
  const parsedText = new Date(txt.replace("·", ""));
  if (!Number.isNaN(parsedText.getTime())) return parsedText;

  return new Date();
}
