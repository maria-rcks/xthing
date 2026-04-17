import { openImagePickerModal } from "./modals";
import { parseCountInput, formatCompactCount, updateCountAria } from "../utils/count";
import { focusEnd, stopEvent } from "../utils/dom";

export function toggleTweetTextEditing(clone: HTMLElement, enabled: boolean) {
  const textBlocks = clone.querySelectorAll<HTMLElement>('[data-testid="tweetText"]');
  textBlocks.forEach((el) => {
    el.contentEditable = enabled ? "true" : "false";
    el.spellcheck = enabled;
  });

  if (!enabled) return;

  const first = textBlocks[0];
  if (!first) return;

  first.focus();
  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(first);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

export function wireClickToEditText(target: HTMLElement, onCommit?: () => void) {
  target.setAttribute("data-xfs-editable", "1");
  target.contentEditable = "false";

  target.addEventListener("click", (event) => {
    const clone = target.closest(".x-fullscreen-clone") as HTMLElement | null;
    if (!clone?.classList.contains("xfs-is-editing")) return;

    event.preventDefault();
    event.stopPropagation();

    target.contentEditable = "true";
    target.spellcheck = false;
    focusEnd(target);
  });

  target.addEventListener("blur", () => {
    target.contentEditable = "false";
    onCommit?.();
  });

  target.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    target.blur();
  });
}

function getCountEditableNode(control: HTMLElement): HTMLElement {
  control.querySelectorAll<HTMLElement>('[data-xfs-count-text="1"]').forEach((el) => {
    if (el.parentElement?.getAttribute("data-testid") !== "app-text-transition-container") {
      el.remove();
    }
  });

  const transition = control.querySelector<HTMLElement>(
    'span[data-testid="app-text-transition-container"]',
  );
  if (transition) {
    const preferred =
      transition.querySelector<HTMLElement>("span.css-1jxf684 span") ||
      transition.querySelector<HTMLElement>("span.css-1jxf684") ||
      transition.querySelector<HTMLElement>("span") ||
      transition;

    preferred.setAttribute("data-xfs-count-text", "1");
    if (!(preferred.textContent || "").trim()) {
      preferred.textContent = "\u00A0";
    }
    return preferred;
  }

  const countWrap =
    control.querySelector<HTMLElement>(".r-1udh08x") ||
    control.querySelector<HTMLElement>('div[dir="ltr"]') ||
    control;

  const transitionSpan = document.createElement("span");
  transitionSpan.setAttribute("data-testid", "app-text-transition-container");
  transitionSpan.style.transitionProperty = "transform";
  transitionSpan.style.transitionDuration = "0.3s";
  transitionSpan.style.transform = "translate3d(0px, 0px, 0px)";

  const valueSpan = document.createElement("span");
  valueSpan.className =
    "css-1jxf684 r-1ttztb7 r-qvutc0 r-poiln3 r-n6v787 r-1cwl3u0 r-1k6nrdp r-n7gxbd";
  valueSpan.setAttribute("data-xfs-count-text", "1");
  valueSpan.textContent = "\u00A0";

  transitionSpan.appendChild(valueSpan);
  countWrap.appendChild(transitionSpan);
  return valueSpan;
}

export function wireCountControlEditing(clone: HTMLElement, control: HTMLElement | null) {
  if (!control) return;

  const editableNode = getCountEditableNode(control);
  control.setAttribute("data-xfs-editable", "1");

  const commit = () => {
    const raw = (editableNode.textContent || "").replace(/\u00A0/g, " ").trim();
    if (!raw) {
      editableNode.textContent = "\u00A0";
      return;
    }

    const parsed = parseCountInput(raw);
    if (parsed == null) {
      editableNode.textContent = "\u00A0";
      return;
    }

    const formatted = formatCompactCount(parsed);
    editableNode.textContent = formatted;
    updateCountAria(control, formatted);
  };

  control.addEventListener(
    "click",
    (event) => {
      if (!clone.classList.contains("xfs-is-editing")) return;

      stopEvent(event);
      const text = (editableNode.textContent || "").replace(/\u00A0/g, "").trim();
      editableNode.contentEditable = "true";
      editableNode.spellcheck = false;
      if (!text) editableNode.textContent = "";
      focusEnd(editableNode);
    },
    true,
  );

  editableNode.addEventListener("blur", () => {
    editableNode.contentEditable = "false";
    commit();
  });

  editableNode.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    editableNode.blur();
  });
}

function collectEditableImageTargets(clone: HTMLElement): HTMLElement[] {
  const images = Array.from(clone.querySelectorAll<HTMLElement>('img[src*="profile_images"]'));
  return Array.from(new Set(images));
}

function applyImageToVisualContainer(target: HTMLElement, nextUrl: string) {
  const container =
    target.closest<HTMLElement>('div[role="link"]') ||
    target.closest<HTMLElement>("a") ||
    target.parentElement;

  if (!container) return;

  const imageNodes = container.querySelectorAll<HTMLImageElement>("img");
  imageNodes.forEach((img) => {
    img.src = nextUrl;
    img.setAttribute("src", nextUrl);
  });

  const bgNodes = [container, ...Array.from(container.querySelectorAll<HTMLElement>("*"))].filter(
    (el) => {
      const bg = el.style.backgroundImage;
      return Boolean(bg && bg.includes("url("));
    },
  );

  bgNodes.forEach((el) => {
    el.style.backgroundImage = `url("${nextUrl}")`;
  });

  if (target instanceof HTMLImageElement) {
    target.src = nextUrl;
    target.setAttribute("src", nextUrl);
  }
}

export function wireImageEditing(clone: HTMLElement) {
  collectEditableImageTargets(clone).forEach((target) => {
    const clickSurface =
      target.closest<HTMLElement>('div[role="link"]') || target.closest<HTMLElement>("a") || target;

    target.setAttribute("data-xfs-image-editable", "1");
    clickSurface.setAttribute("data-xfs-image-editable", "1");

    const openPicker = (event: Event) => {
      if (!clone.classList.contains("xfs-is-editing")) return;

      stopEvent(event);

      const modalColor = getComputedStyle(clone).backgroundColor || "rgb(15, 20, 25)";
      const isCompany = !!target.closest('[data-testid="User-Name"] div[role="link"]');

      openImagePickerModal(
        isCompany ? "Change company icon" : "Change profile picture",
        (nextUrl) => applyImageToVisualContainer(target, nextUrl),
        modalColor,
      );
    };

    clickSurface.addEventListener("click", openPicker, true);
    clickSurface.addEventListener(
      "mousedown",
      (event) => {
        if (!clone.classList.contains("xfs-is-editing")) return;
        event.preventDefault();
        event.stopPropagation();
      },
      true,
    );
  });
}

function findQuotedTweetCards(clone: HTMLElement): HTMLElement[] {
  const byClass = Array.from(
    clone.querySelectorAll<HTMLElement>("div.r-adacv.r-1udh08x.r-1kqtdi0"),
  );
  if (byClass.length) return byClass;

  const quotedUserNames = Array.from(
    clone.querySelectorAll<HTMLElement>('[data-testid="User-Name"]'),
  ).slice(1);
  const cards = quotedUserNames
    .map((userName) => {
      return (
        userName.closest<HTMLElement>("div.r-adacv.r-1udh08x.r-1kqtdi0") ||
        userName.closest<HTMLElement>("div.r-1udh08x.r-1kqtdi0") ||
        userName.closest<HTMLElement>('a[href*="/status/"] > div')
      );
    })
    .filter((card): card is HTMLElement => !!card);

  return Array.from(new Set(cards));
}

export function wireQuoteRemoval(clone: HTMLElement) {
  findQuotedTweetCards(clone).forEach((card) => {
    if (card.querySelector<HTMLElement>(".xfs-quote-remove")) return;

    card.classList.add("xfs-quote-card");

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "xfs-quote-remove";
    removeButton.ariaLabel = "Remove quoted tweet";
    removeButton.textContent = "×";

    removeButton.addEventListener("click", (event) => {
      if (!clone.classList.contains("xfs-is-editing")) return;
      stopEvent(event);

      const quoteLink = card.closest<HTMLElement>('a[href*="/status/"]');
      const removeTarget = quoteLink || card;
      removeTarget.remove();
    });

    removeButton.addEventListener(
      "mousedown",
      (event) => {
        if (!clone.classList.contains("xfs-is-editing")) return;
        stopEvent(event);
      },
      true,
    );

    card.appendChild(removeButton);
  });
}
