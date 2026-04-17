import { setupTweetMenuIntegration } from "./features/menu";
import { createOverlayController } from "./features/overlay";
import { injectStyles } from "./ui/styles";

function bootstrap() {
  injectStyles();

  const overlay = createOverlayController();
  let activeTweetForMenu: HTMLElement | null = null;

  setupTweetMenuIntegration({
    onOpenTweet: (tweet) => {
      activeTweetForMenu = tweet;
      overlay.openFromTweet(tweet);
    },
    getActiveTweet: () => activeTweetForMenu,
    setActiveTweet: (tweet) => {
      activeTweetForMenu = tweet;
    },
  });
}

bootstrap();
