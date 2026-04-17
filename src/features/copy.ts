import { toBlob } from "html-to-image";
import { OVERLAY_ID } from "../constants";
import { isTransparent } from "../utils/color";

const COPY_MAX_DIMENSION = 4096;
const COPY_MAX_AREA = 8_388_608;
const COPY_MIN_SCALE = 0.5;
const COPY_EXCLUDED_SELECTORS = [".xfs-quote-remove", '[data-xfs-verify-placeholder="1"]'];

export type CopyRenderPreset = {
  canvasHeight: number;
  canvasWidth: number;
  id: string;
  label: string;
  pixelRatio: 1;
};

function getSafeBounds(target: HTMLElement) {
  const { height, width } = target.getBoundingClientRect();
  return {
    height: Math.max(1, Math.ceil(height)),
    width: Math.max(1, Math.ceil(width)),
  };
}

function getRenderSizeForScale(width: number, height: number, scale: number): CopyRenderPreset {
  const maxDimensionScale = COPY_MAX_DIMENSION / Math.max(width, height);
  const maxAreaScale = Math.sqrt(COPY_MAX_AREA / (width * height));
  const boundedScale = Math.max(COPY_MIN_SCALE, Math.min(scale, maxDimensionScale, maxAreaScale));

  return {
    canvasHeight: Math.max(1, Math.round(height * boundedScale)),
    canvasWidth: Math.max(1, Math.round(width * boundedScale)),
    id: "",
    label: "",
    pixelRatio: 1,
  };
}

export function getCopyRenderPresets(target: HTMLElement): CopyRenderPreset[] {
  const bounds = getSafeBounds(target);
  const deviceScale = Math.max(1, globalThis.window?.devicePixelRatio || 1);

  const presets = [
    { id: "standard", label: "Standard", scale: 1 },
    { id: "large", label: "Large", scale: Math.max(1.5, deviceScale) },
    { id: "max", label: "Max", scale: Math.max(2, deviceScale * 1.25) },
  ].map(({ id, label, scale }) => {
    const preset = getRenderSizeForScale(bounds.width, bounds.height, scale);
    preset.id = id;
    preset.label = label;
    return preset;
  });

  return presets.filter(
    (preset, index, items) =>
      items.findIndex(
        (candidate) =>
          candidate.canvasWidth === preset.canvasWidth &&
          candidate.canvasHeight === preset.canvasHeight,
      ) === index,
  );
}

export async function copyTweetAsPng(
  target: HTMLElement,
  copyButton: HTMLButtonElement,
  preset = getCopyRenderPresets(target)[0],
) {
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
      ...preset,
    });

    if (!blob) throw new Error("Failed to render image blob");

    const pngBlob =
      blob.type === "image/png"
        ? blob
        : new Blob([await blob.arrayBuffer()], { type: "image/png" });
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);

    copyButton.style.borderColor = "rgba(0, 186, 124, 0.95)";
    copyButton.setAttribute(
      "aria-label",
      `Copied PNG to clipboard (${preset.canvasWidth}×${preset.canvasHeight})`,
    );
  } catch {
    copyButton.style.borderColor = "rgba(244, 33, 46, 0.95)";
    copyButton.setAttribute("aria-label", "Clipboard copy failed");
  }

  setTimeout(() => {
    copyButton.style.borderColor = "rgba(255, 255, 255, 0.2)";
    copyButton.setAttribute("aria-label", previousLabel);
  }, 1400);
}
