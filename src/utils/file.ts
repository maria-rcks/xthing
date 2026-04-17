export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export type MediaKind = "image" | "video";

const VIDEO_FILE_PATTERN = /\.(mp4|webm|mov|m4v|ogg)(?:$|[?#])/i;

export function inferMediaKindFromFile(file: File): MediaKind {
  return file.type.startsWith("video/") ? "video" : "image";
}

export function inferMediaKindFromUrl(url: string): MediaKind {
  if (/^data:video\//i.test(url)) return "video";
  return VIDEO_FILE_PATTERN.test(url) ? "video" : "image";
}
