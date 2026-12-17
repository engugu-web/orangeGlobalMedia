const CLICK_WINDOW_MS = 3000;
const REQUIRED_CLICKS = 5;

// Keep the sequence when the shared header is remounted after returning home.
let clicks = [];

export function shouldOpenCarouselAdmin(event, now = Date.now()) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) {
    clicks = [];
    return false;
  }

  clicks = clicks.filter(time => now - time <= CLICK_WINDOW_MS);
  clicks.push(now);
  if (clicks.length < REQUIRED_CLICKS) return false;

  clicks = [];
  return true;
}
