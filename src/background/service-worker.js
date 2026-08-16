/**
 * Real Twitter - Background Service Worker (Manifest V3)
 */

const DEFAULT_SETTINGS = {
  enabled: true,
  accentColor: '#1DA1F2',
  replaceLogo: true,
  replaceMenuIcons: true,
  replaceFavicon: true,
  replaceTitle: true,
  replacePostWithTweet: true,
  replaceRepostWithRetweet: true,
  replacePremiumWithBlue: true,
  hideGrok: false,
  hidePremiumUpsell: false
};

// Initialize default settings on install or update
chrome.runtime.onInstalled.addListener(async (details) => {
  try {
    const stored = await chrome.storage.sync.get(null);
    if (!stored || Object.keys(stored).length === 0) {
      await chrome.storage.sync.set(DEFAULT_SETTINGS);
      console.log('[Real Twitter] Default settings initialized successfully.');
    }
  } catch (err) {
    console.warn('[Real Twitter] Error during initialization:', err);
  }
});
