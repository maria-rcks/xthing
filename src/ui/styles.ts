import { MENU_ITEM_ATTR, OVERLAY_ID, STYLE_ID } from "../constants";

export function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${OVERLAY_ID} {
      position: fixed;
      inset: 0;
      z-index: 2147483646;
      overflow: auto;
      padding: 0;
    }

    .x-fullscreen-shell {
      width: min(1200px, 100vw);
      min-height: 100vh;
      display: block;
    }

    .x-fullscreen-clone {
      margin: 0 !important;
      transform-origin: top left;
    }

    .x-fullscreen-close {
      position: fixed;
      top: 16px;
      right: 16px;
      width: 38px;
      height: 38px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.9);
      color: white;
      font-size: 24px;
      line-height: 1;
      cursor: pointer;
      display: grid;
      place-items: center;
      z-index: 2147483647;
    }

    .x-fullscreen-close:hover {
      background: rgba(39, 44, 48, 0.95);
    }

    .x-fullscreen-edit {
      position: fixed;
      top: 62px;
      right: 16px;
      width: 38px;
      height: 38px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.9);
      color: white;
      cursor: pointer;
      z-index: 2147483647;
      display: grid;
      place-items: center;
      padding: 0;
    }

    .x-fullscreen-edit:hover {
      background: rgba(39, 44, 48, 0.95);
    }

    .x-fullscreen-copy {
      position: fixed;
      top: 108px;
      right: 16px;
      width: 38px;
      height: 38px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.9);
      color: white;
      cursor: pointer;
      z-index: 2147483647;
      display: grid;
      place-items: center;
      padding: 0;
    }

    .x-fullscreen-copy:hover {
      background: rgba(39, 44, 48, 0.95);
    }

    .x-fullscreen-clone.xfs-is-editing [data-testid="tweetText"],
    .x-fullscreen-clone.xfs-is-editing [data-xfs-editable="1"] {
      cursor: text;
    }

    .x-fullscreen-clone.xfs-is-editing svg[data-testid="icon-verified"],
    .x-fullscreen-clone.xfs-is-editing [data-xfs-image-editable="1"] {
      cursor: pointer;
    }

    .xfs-quote-card {
      position: relative;
    }

    .xfs-quote-remove {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 24px;
      height: 24px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.9);
      color: #fff;
      font-size: 16px;
      line-height: 1;
      display: grid;
      place-items: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.16s ease;
      z-index: 2;
      cursor: pointer;
    }

    .x-fullscreen-clone.xfs-is-editing .xfs-quote-card:hover .xfs-quote-remove {
      opacity: 1;
      pointer-events: auto;
    }

    .xfs-image-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483648;
      background: rgba(0, 0, 0, 0.55);
      display: grid;
      place-items: center;
      padding: 16px;
    }

    .xfs-image-modal {
      width: min(420px, 95vw);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 14px;
      color: #e7e9ea;
      padding: 14px;
      display: grid;
      gap: 10px;
    }

    .xfs-image-modal h3 {
      margin: 0;
      font-size: 16px;
    }

    .xfs-image-dropzone {
      border: 1px dashed rgba(255, 255, 255, 0.35);
      border-radius: 12px;
      min-height: 140px;
      display: grid;
      place-items: center;
      text-align: center;
      padding: 18px 16px;
      color: #c7d1da;
      font-size: 14px;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      white-space: pre-line;
      background: rgba(255, 255, 255, 0.03);
    }

    .xfs-image-dropzone.is-drag {
      border-color: #1d9bf0;
      background: rgba(29, 155, 240, 0.12);
    }

    .xfs-image-help {
      margin: 0;
      color: #8b98a5;
      font-size: 12px;
      text-align: center;
    }

    .xfs-date-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483648;
      background: rgba(0, 0, 0, 0.55);
      display: grid;
      place-items: center;
      padding: 16px;
    }

    .xfs-date-modal {
      width: min(360px, 92vw);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 14px;
      background: rgb(15, 20, 25);
      color: #e7e9ea;
      padding: 14px;
      display: grid;
      gap: 10px;
    }

    .xfs-date-modal h3 {
      margin: 0;
      font-size: 16px;
    }

    .xfs-date-modal input[type="datetime-local"],
    .xfs-date-modal input[type="text"] {
      width: 100%;
      border: 1px solid #2b3137;
      border-radius: 8px;
      background: #11161a;
      color: #e7e9ea;
      height: 38px;
      padding: 0 10px;
      font-size: 14px;
    }

    .xfs-date-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .xfs-date-modal-actions button {
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: transparent;
      color: #e7e9ea;
      padding: 6px 12px;
      cursor: pointer;
    }

    .xfs-date-modal-actions button[data-primary="1"] {
      background: #1d9bf0;
      border-color: transparent;
      color: white;
    }

    [${MENU_ITEM_ATTR}="1"] svg {
      opacity: 0.95;
    }
  `;

  document.documentElement.appendChild(style);
}
