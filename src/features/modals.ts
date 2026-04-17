import { parseDateFromNode, formatTwitterDate, toDateTimeLocalValue } from "../utils/date";
import { stopEvent } from "../utils/dom";
import {
  inferMediaKindFromFile,
  inferMediaKindFromUrl,
  MediaKind,
  readFileAsDataUrl,
} from "../utils/file";

export function openDatePickerModal(dateNode: HTMLElement) {
  const backdrop = document.createElement("div");
  backdrop.className = "xfs-date-modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "xfs-date-modal";
  modal.tabIndex = -1;

  const title = document.createElement("h3");
  title.textContent = "Edit date and time";

  const description = document.createElement("p");
  description.className = "xfs-date-modal-description";
  description.textContent = "Apply a custom timestamp to the selected post or quote.";

  const input = document.createElement("input");
  input.type = "datetime-local";
  const initialDate = parseDateFromNode(dateNode);
  input.value = toDateTimeLocalValue(initialDate);

  const preview = document.createElement("div");
  preview.className = "xfs-date-modal-preview";

  const previewLabel = document.createElement("span");
  previewLabel.textContent = "Preview";

  const previewValue = document.createElement("strong");

  const syncPreview = () => {
    if (!input.value) {
      previewValue.textContent = "Select a date";
      return;
    }

    const next = new Date(input.value);
    previewValue.textContent = Number.isNaN(next.getTime())
      ? "Invalid date"
      : formatTwitterDate(next);
  };

  syncPreview();
  input.addEventListener("input", syncPreview);

  const actions = document.createElement("div");
  actions.className = "xfs-date-modal-actions";

  const cancel = document.createElement("button");
  cancel.textContent = "Cancel";

  const apply = document.createElement("button");
  apply.textContent = "Apply";
  apply.setAttribute("data-primary", "1");

  const close = () => {
    document.removeEventListener("keydown", onKeyDown, true);
    backdrop.remove();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    stopEvent(event);
    close();
  };

  cancel.addEventListener("click", close);
  apply.addEventListener("click", () => {
    if (!input.value) return;

    const next = new Date(input.value);
    if (Number.isNaN(next.getTime())) return;

    dateNode.textContent = formatTwitterDate(next);
    dateNode.setAttribute("datetime", next.toISOString());
    close();
  });

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });

  actions.appendChild(cancel);
  actions.appendChild(apply);

  modal.appendChild(title);
  modal.appendChild(description);
  preview.appendChild(previewLabel);
  preview.appendChild(previewValue);
  modal.appendChild(preview);
  modal.appendChild(input);
  modal.appendChild(actions);

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  document.addEventListener("keydown", onKeyDown, true);
  modal.focus();
  input.focus();
}

export function openImagePickerModal(
  title: string,
  onApply: (nextUrl: string) => void,
  modalColor: string,
) {
  openMediaPickerModal({
    accept: "image/*",
    modalColor,
    onApply: (selection) => {
      if (selection.kind !== "image") return;
      onApply(selection.url);
    },
    title,
  });
}

type MediaSelection = {
  kind: MediaKind;
  url: string;
};

type MediaPickerOptions = {
  accept?: string;
  modalColor: string;
  onApply: (selection: MediaSelection) => void;
  onRemove?: () => void;
  title: string;
};

export function openMediaPickerModal({
  accept = "image/*,video/*",
  modalColor,
  onApply,
  onRemove,
  title,
}: MediaPickerOptions) {
  const backdrop = document.createElement("div");
  backdrop.className = "xfs-image-modal-backdrop";

  const modal = document.createElement("div");
  modal.className = "xfs-image-modal";
  modal.style.background = modalColor;
  modal.tabIndex = -1;

  const heading = document.createElement("h3");
  heading.textContent = title;

  const description = document.createElement("p");
  description.className = "xfs-image-description";
  description.textContent = "Upload a file or paste a direct URL for an image or video.";

  const dropzone = document.createElement("div");
  dropzone.className = "xfs-image-dropzone";
  dropzone.textContent = "Drop media here\nor paste a URL\nor click to upload";

  const urlRow = document.createElement("div");
  urlRow.className = "xfs-image-url-row";

  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.className = "xfs-image-url-input";
  urlInput.placeholder = "https://.../image.png or video.mp4";

  const useUrlButton = document.createElement("button");
  useUrlButton.type = "button";
  useUrlButton.className = "xfs-image-url-apply";
  useUrlButton.textContent = "Use URL";

  const actions = document.createElement("div");
  actions.className = "xfs-image-modal-actions";

  const help = document.createElement("p");
  help.className = "xfs-image-help";
  help.textContent = "Press Esc or click outside to close";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = accept;
  fileInput.style.display = "none";

  const close = () => {
    document.removeEventListener("keydown", onKeyDown, true);
    backdrop.remove();
  };

  const applyAndClose = (nextUrl: string, kind: MediaKind) => {
    if (!nextUrl) return;
    onApply({ kind, url: nextUrl });
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    stopEvent(event);
    close();
  };

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    try {
      applyAndClose(await readFileAsDataUrl(file), inferMediaKindFromFile(file));
    } catch {
      // ignore
    }
  });

  const applyUrlInput = () => {
    const nextUrl = urlInput.value.trim();
    if (!nextUrl) return;
    applyAndClose(nextUrl, inferMediaKindFromUrl(nextUrl));
  };

  useUrlButton.addEventListener("click", applyUrlInput);
  urlInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyUrlInput();
  });

  dropzone.addEventListener("click", () => fileInput.click());

  dropzone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropzone.classList.add("is-drag");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("is-drag");
  });

  dropzone.addEventListener("drop", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.remove("is-drag");

    const file = event.dataTransfer?.files?.[0];
    if (!file || (!file.type.startsWith("image/") && !file.type.startsWith("video/"))) return;

    try {
      applyAndClose(await readFileAsDataUrl(file), inferMediaKindFromFile(file));
    } catch {
      // ignore
    }
  });

  modal.addEventListener("paste", async (event) => {
    const items = event.clipboardData?.items;
    const imageItem = items
      ? Array.from(items).find((item) => item.type.startsWith("image/"))
      : null;

    if (imageItem) {
      const file = imageItem.getAsFile();
      if (!file) return;

      event.preventDefault();
      try {
        applyAndClose(await readFileAsDataUrl(file), inferMediaKindFromFile(file));
      } catch {
        // ignore
      }
      return;
    }

    const pastedText = event.clipboardData?.getData("text/plain")?.trim() || "";
    if (/^https?:\/\//i.test(pastedText)) {
      event.preventDefault();
      urlInput.value = pastedText;
      applyUrlInput();
    }
  });

  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });

  if (onRemove) {
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "xfs-image-remove";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      onRemove();
      close();
    });
    actions.appendChild(removeButton);
  }

  modal.appendChild(heading);
  modal.appendChild(description);
  modal.appendChild(dropzone);
  urlRow.appendChild(urlInput);
  urlRow.appendChild(useUrlButton);
  modal.appendChild(urlRow);
  modal.appendChild(help);
  modal.appendChild(actions);
  modal.appendChild(fileInput);

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  document.addEventListener("keydown", onKeyDown, true);
  modal.focus();
}
