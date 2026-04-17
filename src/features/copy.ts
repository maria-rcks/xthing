import { toBlob } from "html-to-image";
import { OVERLAY_ID } from "../constants";
import { isTransparent } from "../utils/color";

export async function copyTweetAsPng(target: HTMLElement, copyButton: HTMLButtonElement) {
  const previousLabel = copyButton.getAttribute("aria-label") || "Copy tweet as PNG";

  const targetBg = getComputedStyle(target).backgroundColor;
  const overlayNode = (target.closest(`#${OVERLAY_ID}`) as Element | null) || document.body;
  const overlayBg = getComputedStyle(overlayNode).backgroundColor;
  const background = !isTransparent(targetBg)
    ? targetBg
    : !isTransparent(overlayBg)
      ? overlayBg
      : "rgb(15, 20, 25)";

  try {
    const blob = await toBlob(target, {
      pixelRatio: Math.min(4, Math.max(2, window.devicePixelRatio * 2)),
      cacheBust: false,
      backgroundColor: background,
    });

    if (!blob) throw new Error("Failed to render image blob");

    const pngBlob =
      blob.type === "image/png"
        ? blob
        : new Blob([await blob.arrayBuffer()], { type: "image/png" });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);

    copyButton.style.borderColor = "rgba(0, 186, 124, 0.95)";
    copyButton.setAttribute("aria-label", "Copied PNG to clipboard");
  } catch {
    copyButton.style.borderColor = "rgba(244, 33, 46, 0.95)";
    copyButton.setAttribute("aria-label", "Clipboard copy failed");
  }

  setTimeout(() => {
    copyButton.style.borderColor = "rgba(255, 255, 255, 0.2)";
    copyButton.setAttribute("aria-label", previousLabel);
  }, 1400);
}
