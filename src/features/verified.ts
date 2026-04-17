import { getDisplayNameSpanFromUserName } from "./tweet-dom";

export type VerifyMode = "none" | "blue" | "gold";

export type VerifyAnchor = {
  parent: HTMLElement;
  nextSibling: ChildNode | null;
};

export function makeVerifiedBadge(mode: VerifyMode): SVGElement {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 22 22");
  svg.setAttribute("aria-label", "Verified account");
  svg.setAttribute("role", "img");
  svg.setAttribute("data-testid", "icon-verified");
  svg.setAttribute(
    "class",
    "r-4qtqp9 r-yyyyoo r-1xvli5t r-bnwqim r-lrvibr r-m6rgpd r-1cvl2hr r-f9ja8p r-og9te1 r-3t4u6i",
  );

  if (mode === "gold") {
    const defs = document.createElementNS(svgNS, "defs");
    const gradient = document.createElementNS(svgNS, "linearGradient");
    gradient.setAttribute("id", `xfs-gold-${Math.random().toString(36).slice(2, 7)}`);
    gradient.setAttribute("x1", "0");
    gradient.setAttribute("y1", "0");
    gradient.setAttribute("x2", "1");
    gradient.setAttribute("y2", "1");

    const s1 = document.createElementNS(svgNS, "stop");
    s1.setAttribute("offset", "0%");
    s1.setAttribute("stop-color", "#f8e36e");
    const s2 = document.createElementNS(svgNS, "stop");
    s2.setAttribute("offset", "60%");
    s2.setAttribute("stop-color", "#d89a00");
    const s3 = document.createElementNS(svgNS, "stop");
    s3.setAttribute("offset", "100%");
    s3.setAttribute("stop-color", "#f4d54d");

    gradient.appendChild(s1);
    gradient.appendChild(s2);
    gradient.appendChild(s3);
    defs.appendChild(gradient);
    svg.appendChild(defs);

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z",
    );
    path.setAttribute("fill", `url(#${gradient.getAttribute("id")})`);
    svg.appendChild(path);
    return svg;
  }

  const path = document.createElementNS(svgNS, "path");
  path.setAttribute(
    "d",
    "M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z",
  );
  path.setAttribute("fill", "#1d9bf0");
  svg.appendChild(path);
  return svg;
}

export function getVerifyAnchorForUserName(userName: Element | null): VerifyAnchor | null {
  if (!userName) return null;

  const existingBadge = userName.querySelector<SVGElement>('svg[data-testid="icon-verified"]');
  if (existingBadge?.parentElement) {
    return {
      parent: existingBadge.parentElement,
      nextSibling: existingBadge.nextSibling,
    };
  }

  const displayNameSpan = getDisplayNameSpanFromUserName(userName);
  const fallbackParent = displayNameSpan?.closest("span")?.parentElement as HTMLElement | null;
  if (!fallbackParent) return null;

  return {
    parent: fallbackParent,
    nextSibling: null,
  };
}

export function getVerifyAnchor(clone: HTMLElement): VerifyAnchor | null {
  return getVerifyAnchorForUserName(clone.querySelector('[data-testid="User-Name"]'));
}

export function applyVerifiedModeForUserName(
  userName: Element | null,
  mode: VerifyMode,
  anchor: VerifyAnchor | null,
) {
  if (!userName || !anchor) return;

  userName
    .querySelectorAll('svg[data-testid="icon-verified"], svg[data-xfs-verify-placeholder="1"]')
    .forEach((el) => el.remove());

  if (mode === "none") return;

  const badge = makeVerifiedBadge(mode);
  anchor.parent.insertBefore(badge, anchor.nextSibling);
}

export function applyVerifiedMode(
  clone: HTMLElement,
  mode: VerifyMode,
  anchor: VerifyAnchor | null,
) {
  applyVerifiedModeForUserName(clone.querySelector('[data-testid="User-Name"]'), mode, anchor);
}

export function detectVerifyModeForUserName(userName: Element | null): VerifyMode {
  if (!userName) return "none";

  const existingBadge = userName.querySelector('svg[data-testid="icon-verified"]');
  if (!existingBadge) return "none";

  const hasGradient =
    !!existingBadge.querySelector("linearGradient") || /url\(#/i.test(existingBadge.innerHTML);
  return hasGradient ? "gold" : "blue";
}

export function detectVerifyMode(clone: HTMLElement): VerifyMode {
  return detectVerifyModeForUserName(clone.querySelector('[data-testid="User-Name"]'));
}
