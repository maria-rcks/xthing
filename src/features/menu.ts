import { MENU_ITEM_ATTR } from "../constants";
import { fullscreenIconSvgMarkup } from "../ui/icons";

type MenuIntegrationOptions = {
  onOpenTweet: (tweet: HTMLElement) => void;
  getActiveTweet: () => HTMLElement | null;
  setActiveTweet: (tweet: HTMLElement | null) => void;
};

function isTweetContextMenu(menu: HTMLElement): boolean {
  const text = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))
    .map((el) => (el.textContent || "").trim().toLowerCase())
    .join(" | ");

  const tweetMenuSignals = [
    "embed post",
    "mute this conversation",
    "view post activity",
    "report post",
    "view hidden replies",
    "request community note",
    "add/remove from lists",
    "unfollow @",
    "block @",
  ];

  return tweetMenuSignals.some((signal) => text.includes(signal));
}

function patchMenu(menu: HTMLElement, options: MenuIntegrationOptions) {
  if (!isTweetContextMenu(menu)) return;
  if (menu.querySelector(`[${MENU_ITEM_ATTR}="1"]`)) return;

  const templateItem = menu.querySelector('[role="menuitem"]') as HTMLElement | null;
  if (!templateItem) return;

  const item = templateItem.cloneNode(true) as HTMLElement;
  item.setAttribute(MENU_ITEM_ATTR, "1");

  const allSpans = item.querySelectorAll("span");
  const labelSpan = allSpans.length ? (allSpans[allSpans.length - 1] as HTMLElement) : null;
  if (labelSpan) labelSpan.textContent = "Fullscreen";

  const firstSvg = item.querySelector("svg");
  if (firstSvg?.parentElement) {
    firstSvg.parentElement.innerHTML = fullscreenIconSvgMarkup();
  }

  item.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const fallbackTweet = document
      .querySelector('button[aria-label="More"][aria-expanded="true"]')
      ?.closest('article[data-testid="tweet"]') as HTMLElement | null;

    const tweet = options.getActiveTweet() || fallbackTweet;
    if (!tweet) return;

    options.setActiveTweet(tweet);
    options.onOpenTweet(tweet);
  });

  menu.appendChild(item);
}

function wireMoreButtonTracking(options: MenuIntegrationOptions) {
  document.addEventListener(
    "click",
    (event) => {
      const target = event.target as Element | null;
      if (!target) return;

      const moreButton = target.closest('article[data-testid="tweet"] button[aria-label="More"]');
      if (!moreButton) return;

      const tweet = moreButton.closest('article[data-testid="tweet"]') as HTMLElement | null;
      if (!tweet) return;

      options.setActiveTweet(tweet);

      setTimeout(() => {
        document
          .querySelectorAll<HTMLElement>('[role="menu"]')
          .forEach((menu) => patchMenu(menu, options));
      }, 40);
    },
    true,
  );
}

function observeMenus(options: MenuIntegrationOptions) {
  const observer = new MutationObserver(() => {
    document
      .querySelectorAll<HTMLElement>('[role="menu"]')
      .forEach((menu) => patchMenu(menu, options));
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
}

export function setupTweetMenuIntegration(options: MenuIntegrationOptions) {
  wireMoreButtonTracking(options);
  observeMenus(options);
}
