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

    .xfs-copy-control {
      position: fixed;
      top: 154px;
      right: 16px;
      z-index: 2147483647;
      display: grid;
      justify-items: end;
      gap: 8px;
    }

    .x-fullscreen-copy {
      width: 38px;
      height: 38px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 999px;
      background: rgba(15, 20, 25, 0.9);
      color: white;
      cursor: pointer;
      display: grid;
      place-items: center;
      padding: 0;
    }

    .x-fullscreen-copy:hover {
      background: rgba(39, 44, 48, 0.95);
    }

    .xfs-copy-meta {
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.82);
      color: #d6d9db;
      font-size: 11px;
      font-weight: 600;
      line-height: 1;
      opacity: 0;
      padding: 6px 9px;
      pointer-events: none;
      transform: translateY(-4px);
      transition: opacity 0.16s ease, transform 0.16s ease;
      white-space: nowrap;
    }

    .xfs-copy-control:hover .xfs-copy-meta,
    .xfs-copy-control:focus-within .xfs-copy-meta,
    .xfs-copy-control.is-open .xfs-copy-meta {
      opacity: 1;
      transform: translateY(0);
    }

    .xfs-copy-menu {
      display: none;
      width: 170px;
      border: 1px solid #2f3336;
      border-radius: 18px;
      background: rgba(0, 0, 0, 0.96);
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }

    .xfs-copy-control.is-open .xfs-copy-menu {
      display: grid;
    }

    .xfs-copy-menu-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border: 0;
      border-bottom: 1px solid #16181c;
      background: transparent;
      color: #e7e9ea;
      cursor: pointer;
      padding: 12px 14px;
      text-align: left;
    }

    .xfs-copy-menu-item:last-child {
      border-bottom: 0;
    }

    .xfs-copy-menu-item strong {
      font-size: 13px;
      font-weight: 700;
    }

    .xfs-copy-menu-item span {
      color: #71767b;
      font-size: 12px;
    }

    .xfs-copy-menu-item:hover {
      background: #080808;
    }

    .x-fullscreen-media {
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
      font-size: 22px;
      line-height: 1;
    }

    .x-fullscreen-media:hover {
      background: rgba(39, 44, 48, 0.95);
    }

    .x-fullscreen-clone.xfs-is-editing [data-testid="tweetText"],
    .x-fullscreen-clone.xfs-is-editing [data-xfs-editable="1"] {
      cursor: text;
    }

    .x-fullscreen-clone.xfs-is-editing svg[data-testid="icon-verified"],
    .x-fullscreen-clone.xfs-is-editing [data-xfs-image-editable="1"],
    .x-fullscreen-clone.xfs-is-editing [data-xfs-media-root="1"] {
      cursor: pointer;
    }

    .xfs-media-root {
      position: relative;
      display: block;
      margin-top: 12px;
      border-radius: 18px;
      overflow: hidden;
      background: #0f1419;
    }

    .xfs-custom-media-root {
      border: 1px solid #2f3336;
    }

    .xfs-media-asset {
      width: 100%;
      max-height: min(70vh, 680px);
      object-fit: cover;
      display: block;
      background: #0f1419;
    }

    .xfs-media-toolbar {
      position: absolute;
      top: 10px;
      right: 10px;
      display: flex;
      gap: 8px;
      opacity: 0;
      transform: translateY(-4px);
      transition: opacity 0.16s ease, transform 0.16s ease;
      z-index: 3;
    }

    .x-fullscreen-clone.xfs-is-editing .xfs-media-root:hover .xfs-media-toolbar {
      opacity: 1;
      transform: translateY(0);
    }

    .xfs-media-action {
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.82);
      color: #fff;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 10px;
      cursor: pointer;
    }

    .xfs-media-action-danger {
      color: #ff9b9b;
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
      border: 1px solid #2f3336;
      border-radius: 18px;
      color: #e7e9ea;
      box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
      padding: 18px;
      display: grid;
      gap: 12px;
    }

    .xfs-image-modal h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
    }

    .xfs-image-description {
      margin: 0;
      color: #71767b;
      font-size: 13px;
      line-height: 1.45;
    }

    .xfs-image-dropzone {
      border: 1px dashed #2f3336;
      border-radius: 16px;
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
      background: #080808;
    }

    .xfs-image-dropzone.is-drag {
      border-color: #71767b;
      background: #111;
    }

    .xfs-image-url-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px;
    }

    .xfs-image-url-input {
      width: 100%;
      border: 1px solid #2f3336;
      border-radius: 14px;
      background: #080808;
      color: #e7e9ea;
      height: 44px;
      padding: 0 14px;
      font-size: 14px;
    }

    .xfs-image-url-apply,
    .xfs-image-remove {
      border: 1px solid #2f3336;
      border-radius: 999px;
      background: #000;
      color: #e7e9ea;
      padding: 0 14px;
      height: 44px;
      cursor: pointer;
      font-weight: 600;
    }

    .xfs-image-remove {
      color: #ff9b9b;
    }

    .xfs-image-modal-actions {
      display: flex;
      justify-content: flex-end;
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
      border: 1px solid #2f3336;
      border-radius: 18px;
      background: #000;
      color: #e7e9ea;
      box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
      padding: 18px;
      display: grid;
      gap: 12px;
    }

    .xfs-date-modal h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
    }

    .xfs-date-modal-description {
      margin: 0;
      color: #71767b;
      font-size: 13px;
      line-height: 1.45;
    }

    .xfs-date-modal-preview {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border: 1px solid #2f3336;
      border-radius: 14px;
      background: #080808;
      padding: 12px 14px;
      font-size: 13px;
      color: #71767b;
    }

    .xfs-date-modal-preview strong {
      color: #e7e9ea;
      font-size: 14px;
      font-weight: 600;
      text-align: right;
    }

    .xfs-date-modal input[type="datetime-local"],
    .xfs-date-modal input[type="text"] {
      width: 100%;
      border: 1px solid #2f3336;
      border-radius: 14px;
      background: #080808;
      color: #e7e9ea;
      height: 46px;
      padding: 0 14px;
      font-size: 14px;
    }

    .xfs-date-modal input[type="datetime-local"]:focus,
    .xfs-date-modal input[type="text"]:focus {
      outline: 1px solid #71767b;
      border-color: #71767b;
    }

    .xfs-date-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    .xfs-date-modal-actions button {
      border: 1px solid #2f3336;
      border-radius: 999px;
      background: #000;
      color: #e7e9ea;
      padding: 8px 14px;
      cursor: pointer;
      font-weight: 600;
    }

    .xfs-date-modal-actions button[data-primary="1"] {
      background: #eff3f4;
      border-color: #eff3f4;
      color: #0f1419;
    }

    .xfs-date-modal-actions button:hover {
      background: #16181c;
    }

    .xfs-date-modal-actions button[data-primary="1"]:hover {
      background: #d7dbdc;
      border-color: #d7dbdc;
    }

    [${MENU_ITEM_ATTR}="1"] svg {
      opacity: 0.95;
    }
  `;

  document.documentElement.appendChild(style);
}
