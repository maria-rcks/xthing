import { toBlob } from "html-to-image";
import { OVERLAY_ID } from "../constants";
import { isTransparent } from "../utils/color";

const COPY_MAX_DIMENSION = 4096;
const COPY_MAX_AREA = 8_388_608;
const COPY_MIN_SCALE = 0.5;
const COPY_EXCLUDED_SELECTORS = [".xfs-quote-remove", '[data-xfs-verify-placeholder="1"]'];

function getCopyRenderSize(target: HTMLElement) {
  const { width, height } = target.getBoundingClientRect();
  const safeWidth = Math.max(1, Math.ceil(width));
  const safeHeight = Math.max(1, Math.ceil(height));
  const preferredScale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const maxDimensionScale = COPY_MAX_DIMENSION / Math.max(safeWidth, safeHeight);
  const maxAreaScale = Math.sqrt(COPY_MAX_AREA / (safeWidth * safeHeight));
  const scale = Math.max(COPY_MIN_SCALE, Math.min(preferredScale, maxDimensionScale, maxAreaScale));

  return {
    canvasHeight: Math.max(1, Math.round(safeHeight * scale)),
    canvasWidth: Math.max(1, Math.round(safeWidth * scale)),
    pixelRatio: 1,
  };
}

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
      cacheBust: false,
      backgroundColor: background,
      filter: (node) => {
        if (!(node instanceof HTMLElement)) return true;
        return !COPY_EXCLUDED_SELECTORS.some((selector) => node.matches(selector));
      },
      ...getCopyRenderSize(target),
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
