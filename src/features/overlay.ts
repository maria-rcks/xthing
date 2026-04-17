import { OVERLAY_ID, MENU_ITEM_ATTR } from "../constants";
import { copyIconSvgMarkup, editIconSvgMarkup } from "../ui/icons";
import { getOverlayBackground } from "../utils/color";
import { stopEvent } from "../utils/dom";
import { copyTweetAsPng } from "./copy";
import {
  insertMediaAttachment,
  wireAttachmentEditing,
  wireClickToEditText,
  toggleTweetTextEditing,
  wireCountControlEditing,
  wireImageEditing,
  wireQuoteRemoval,
} from "./editing";
import { openDatePickerModal, openMediaPickerModal } from "./modals";
import { MediaKind } from "../utils/file";
import {
  getDisplayNameSpanFromUserName,
  getHandleSpanFromUserName,
  removeRelevantControl,
} from "./tweet-dom";
import {
  applyVerifiedModeForUserName,
  detectVerifyModeForUserName,
  getVerifyAnchorForUserName,
  makeVerifiedBadge,
  VerifyMode,
} from "./verified";

export function createOverlayController() {
  type MediaSelection = {
    kind: MediaKind;
    url: string;
  };

  let previousBodyOverflow = "";

  const onEsc = (event: KeyboardEvent) => {
    if (event.key === "Escape") close();
  };

  const close = () => {
    const overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) return;

    overlay.remove();
    document.body.style.overflow = previousBodyOverflow;
    document.removeEventListener("keydown", onEsc);
  };

  const openFromTweet = (article: HTMLElement) => {
    close();

    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.style.background = getOverlayBackground(article);

    const closeButton = document.createElement("button");
    closeButton.className = "x-fullscreen-close";
    closeButton.textContent = "×";
    closeButton.ariaLabel = "Close fullscreen";
    closeButton.addEventListener("click", close);

    const editButton = document.createElement("button");
    editButton.className = "x-fullscreen-edit";
    editButton.ariaLabel = "Edit tweet content";
    editButton.innerHTML = editIconSvgMarkup();

    const copyButton = document.createElement("button");
    copyButton.className = "x-fullscreen-copy";
    copyButton.ariaLabel = "Copy tweet as PNG";
    copyButton.innerHTML = copyIconSvgMarkup();

    const mediaButton = document.createElement("button");
    mediaButton.className = "x-fullscreen-media";
    mediaButton.ariaLabel = "Add attachment";
    mediaButton.textContent = "+";

    const shell = document.createElement("div");
    shell.className = "x-fullscreen-shell";

    const clone = article.cloneNode(true) as HTMLElement;
    clone.classList.add("x-fullscreen-clone");
    clone.querySelectorAll(`[${MENU_ITEM_ATTR}="1"]`).forEach((el) => el.remove());
    removeRelevantControl(clone);

    const originalWidth = Math.max(320, article.getBoundingClientRect().width || 600);
    const targetWidth = Math.min(window.innerWidth - 72, 1100);
    const scale = Math.max(1.2, Math.min(2, targetWidth / originalWidth));
    clone.style.zoom = `${scale}`;

    wireImageEditing(clone);
    wireAttachmentEditing(clone);
    wireQuoteRemoval(clone);

    const userNameBlocks = Array.from(
      clone.querySelectorAll<HTMLElement>('[data-testid="User-Name"]'),
    );
    userNameBlocks.forEach((userName) => {
      const displayNameSpan = getDisplayNameSpanFromUserName(userName);
      if (displayNameSpan) {
        wireClickToEditText(displayNameSpan, () => {
          if (!displayNameSpan.textContent?.trim()) displayNameSpan.textContent = " ";
        });
      }

      const handleSpan = getHandleSpanFromUserName(userName);
      if (handleSpan) {
        wireClickToEditText(handleSpan, () => {
          const raw = (handleSpan.textContent || "").replace(/\s+/g, "").trim();
          handleSpan.textContent = raw ? (raw.startsWith("@") ? raw : `@${raw}`) : "@";
        });
      }
    });

    clone.querySelectorAll<HTMLElement>("time").forEach((dateNode) => {
      dateNode.setAttribute("data-xfs-editable", "1");

      const dateClickTarget = dateNode.closest("a") || dateNode;
      dateClickTarget.addEventListener(
        "click",
        (event) => {
          if (!clone.classList.contains("xfs-is-editing")) return;
          stopEvent(event);
          openDatePickerModal(dateNode);
        },
        true,
      );
    });

    const commentsControl = clone.querySelector<HTMLElement>('[data-testid="reply"]');
    const repostsControl = clone.querySelector<HTMLElement>('[data-testid="retweet"]');
    const likesControl = clone.querySelector<HTMLElement>('[data-testid="like"]');
    const bookmarksControl = clone.querySelector<HTMLElement>('[data-testid="bookmark"]');
    const quotesControl =
      clone.querySelector<HTMLElement>('a[href*="/retweets/with_comments"]') ||
      clone.querySelector<HTMLElement>('a[href*="/quotes"]');
    const viewsControl = clone.querySelector<HTMLElement>('a[href*="/analytics"]');

    wireCountControlEditing(clone, commentsControl);
    wireCountControlEditing(clone, repostsControl);
    wireCountControlEditing(clone, likesControl);
    wireCountControlEditing(clone, bookmarksControl);
    wireCountControlEditing(clone, quotesControl);
    wireCountControlEditing(clone, viewsControl);

    const verifyControllers = userNameBlocks.map((userName) => {
      let verifyMode: VerifyMode = detectVerifyModeForUserName(userName);
      const verifyAnchor = getVerifyAnchorForUserName(userName);

      const installVerifyClickHandlers = () => {
        userName
          .querySelectorAll<SVGElement>('svg[data-testid="icon-verified"]')
          .forEach((badge) => {
            badge.setAttribute("title", "Click to switch: blue → gold → none");
            if (badge.dataset.xfsVerifyBound === "1") return;

            badge.dataset.xfsVerifyBound = "1";
            badge.addEventListener("click", (event) => {
              if (!clone.classList.contains("xfs-is-editing")) return;

              event.preventDefault();
              event.stopPropagation();

              verifyMode = verifyMode === "blue" ? "gold" : verifyMode === "gold" ? "none" : "blue";
              applyVerifiedModeForUserName(userName, verifyMode, verifyAnchor);
              ensureVerifyControl();
            });
          });
      };

      const ensureVerifyControl = () => {
        userName
          .querySelectorAll('svg[data-xfs-verify-placeholder="1"]')
          .forEach((el) => el.remove());
        if (!verifyAnchor) return;

        if (verifyMode !== "none") {
          installVerifyClickHandlers();
          return;
        }

        if (!clone.classList.contains("xfs-is-editing")) return;

        const placeholder = makeVerifiedBadge("blue");
        placeholder.setAttribute("data-xfs-verify-placeholder", "1");
        placeholder.style.opacity = "0.45";
        placeholder.style.cursor = "pointer";
        placeholder.setAttribute("title", "Click to set verification");
        placeholder.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          verifyMode = "blue";
          applyVerifiedModeForUserName(userName, verifyMode, verifyAnchor);
          ensureVerifyControl();
        });

        verifyAnchor.parent.insertBefore(placeholder, verifyAnchor.nextSibling);
      };

      ensureVerifyControl();
      return { ensureVerifyControl };
    });

    copyButton.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await copyTweetAsPng(clone, copyButton);
    });

    mediaButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      openMediaPickerModal({
        modalColor: getComputedStyle(clone).backgroundColor || "rgb(0, 0, 0)",
        onApply: (selection: MediaSelection) => {
          insertMediaAttachment(clone, selection);
        },
        title: "Add attachment",
      });
    });

    let isEditing = false;
    editButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      isEditing = !isEditing;
      clone.classList.toggle("xfs-is-editing", isEditing);
      toggleTweetTextEditing(clone, isEditing);

      if (!isEditing) {
        clone
          .querySelectorAll<HTMLElement>('[data-xfs-editable="1"], [data-xfs-count-text="1"]')
          .forEach((el) => {
            el.contentEditable = "false";
          });
      }

      verifyControllers.forEach((controller) => controller.ensureVerifyControl());
      editButton.setAttribute("aria-label", isEditing ? "Done editing" : "Edit tweet content");
      editButton.style.borderColor = isEditing
        ? "rgba(29, 155, 240, 0.85)"
        : "rgba(255, 255, 255, 0.2)";
    });

    shell.appendChild(clone);
    overlay.appendChild(shell);
    overlay.appendChild(closeButton);
    overlay.appendChild(editButton);
    overlay.appendChild(mediaButton);
    overlay.appendChild(copyButton);

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close();
    });

    document.body.appendChild(overlay);
    document.addEventListener("keydown", onEsc);
  };

  return { openFromTweet, close };
}
