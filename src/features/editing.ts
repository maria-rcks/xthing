import { openImagePickerModal, openMediaPickerModal } from "./modals";
import { parseCountInput, formatCompactCount, updateCountAria } from "../utils/count";
import { focusEnd, stopEvent } from "../utils/dom";
import { MediaKind } from "../utils/file";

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
      if ((event.target as Element | null)?.closest(".xfs-quote-remove")) return;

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

type MediaSelection = {
  kind: MediaKind;
  url: string;
};

type EditableMediaTarget = {
  kind: MediaKind;
  root: HTMLElement;
};

function inferMediaKindFromRoot(root: HTMLElement): MediaKind {
  if (
    root.matches('a[href*="/video/"]') ||
    !!root.querySelector('video, button[aria-label="Play Video"], [aria-label="Play Video"]')
  ) {
    return "video";
  }

  return "image";
}

function collectEditableMediaTargets(clone: HTMLElement): EditableMediaTarget[] {
  const roots = new Set<HTMLElement>();

  clone
    .querySelectorAll<HTMLElement>('a[href*="/photo/"], a[href*="/video/"], video')
    .forEach((node) => {
      const root =
        node.closest<HTMLElement>('a[href*="/photo/"], a[href*="/video/"]') ||
        node.closest<HTMLElement>("video") ||
        node;

      if (
        !root ||
        root.closest(
          '[data-testid="User-Name"], [data-testid="Tweet-User-Avatar"], .xfs-quote-remove',
        )
      ) {
        return;
      }

      roots.add(root);
    });

  return Array.from(roots).map((root) => ({ kind: inferMediaKindFromRoot(root), root }));
}

function createMediaNode(selection: MediaSelection): HTMLElement {
  if (selection.kind === "video") {
    const video = document.createElement("video");
    video.className = "xfs-media-asset";
    video.controls = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = selection.url;
    return video;
  }

  const image = document.createElement("img");
  image.className = "xfs-media-asset";
  image.alt = "Edited attachment";
  image.draggable = false;
  image.src = selection.url;
  return image;
}

function applySelectionToMediaRoot(root: HTMLElement, selection: MediaSelection) {
  root.classList.add("xfs-media-root", "xfs-custom-media-root");
  root.dataset.xfsMediaKind = selection.kind;
  root.removeAttribute("href");
  root.removeAttribute("target");
  root.removeAttribute("rel");
  root.innerHTML = "";
  root.appendChild(createMediaNode(selection));
}

function mountMediaToolbar(clone: HTMLElement, root: HTMLElement, kind: MediaKind) {
  root.classList.add("xfs-media-root");
  root.dataset.xfsMediaKind = kind;
  root.setAttribute("data-xfs-media-root", "1");

  if (root.dataset.xfsMediaBound === "1") return;
  root.dataset.xfsMediaBound = "1";

  const openPicker = (event: Event) => {
    if (!clone.classList.contains("xfs-is-editing")) return;
    if ((event.target as Element | null)?.closest(".xfs-media-toolbar, .xfs-quote-remove")) return;

    stopEvent(event);
    openMediaPickerModal({
      modalColor: getComputedStyle(clone).backgroundColor || "rgb(0, 0, 0)",
      onApply: (selection) => {
        applySelectionToMediaRoot(root, selection);
      },
      onRemove: () => root.remove(),
      title: "Edit attachment",
    });
  };

  const toolbar = document.createElement("div");
  toolbar.className = "xfs-media-toolbar";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "xfs-media-action";
  editButton.textContent = "Replace";
  editButton.addEventListener("click", openPicker);

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "xfs-media-action xfs-media-action-danger";
  removeButton.textContent = "Remove";
  removeButton.addEventListener("click", (event) => {
    if (!clone.classList.contains("xfs-is-editing")) return;
    stopEvent(event);
    root.remove();
  });

  toolbar.appendChild(editButton);
  toolbar.appendChild(removeButton);
  root.appendChild(toolbar);

  root.addEventListener("click", openPicker, true);
  root.addEventListener(
    "mousedown",
    (event) => {
      if (!clone.classList.contains("xfs-is-editing")) return;
      if ((event.target as Element | null)?.closest(".xfs-media-toolbar")) return;
      stopEvent(event);
    },
    true,
  );
}

export function wireAttachmentEditing(clone: HTMLElement) {
  collectEditableMediaTargets(clone).forEach(({ kind, root }) => {
    mountMediaToolbar(clone, root, kind);
  });
}

export function insertMediaAttachment(clone: HTMLElement, selection: MediaSelection) {
  const root = document.createElement("div");
  applySelectionToMediaRoot(root, selection);

  const insertBefore =
    clone.querySelector<HTMLElement>(".xfs-quote-card")?.parentElement ||
    clone.querySelector<HTMLElement>('[data-testid="reply"]')?.closest("div[role='group']")
      ?.parentElement;

  if (insertBefore?.parentElement) {
    insertBefore.parentElement.insertBefore(root, insertBefore);
  } else {
    clone.appendChild(root);
  }

  mountMediaToolbar(clone, root, selection.kind);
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
      const removeTarget = card.parentElement?.childElementCount === 2 ? card.parentElement : card;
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
