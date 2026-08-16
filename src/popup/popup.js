/**
 * Real Twitter - Popup Settings Logic
 * Matches Figma Node 8:8 specs and manages Chrome Extension state
 */

document.addEventListener('DOMContentLoaded', async () => {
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
    hidePremiumUpsell: true
  };

  let currentSettings = { ...DEFAULT_SETTINGS };

  // DOM Elements
  const masterToggle = document.getElementById('masterToggle');
  const masterStatusLabel = document.getElementById('masterStatusLabel');
  const replaceLogo = document.getElementById('replaceLogo');
  const replaceMenuIcons = document.getElementById('replaceMenuIcons');
  const replaceFavicon = document.getElementById('replaceFavicon');
  const replacePostWithTweet = document.getElementById('replacePostWithTweet');
  const replaceRepostWithRetweet = document.getElementById('replaceRepostWithRetweet');
  const replacePremiumWithBlue = document.getElementById('replacePremiumWithBlue');
  const hideGrok = document.getElementById('hideGrok');
  const hidePremiumUpsell = document.getElementById('hidePremiumUpsell');
  const colorChips = document.querySelectorAll('.color-chip');

  const contentArea = document.querySelector('.content-area');
  const childInputs = [
    replaceLogo,
    replaceMenuIcons,
    replaceFavicon,
    replacePostWithTweet,
    replaceRepostWithRetweet,
    replacePremiumWithBlue,
    hideGrok,
    hidePremiumUpsell
  ];

  /**
   * Load settings from storage
   */
  async function loadSettings() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        if (chrome.storage.sync) {
          const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
          currentSettings = { ...DEFAULT_SETTINGS, ...stored };
        } else if (chrome.storage.local) {
          const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
          currentSettings = { ...DEFAULT_SETTINGS, ...stored };
        }
      }
    } catch (err) {
      console.warn('Could not load settings from storage:', err);
    }
    updateUIFromSettings();
  }

  /**
   * Save settings to storage
   */
  async function saveSettings() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        if (chrome.storage.sync) {
          await chrome.storage.sync.set(currentSettings);
        } else if (chrome.storage.local) {
          await chrome.storage.local.set(currentSettings);
        }
      }
    } catch (err) {
      console.warn('Could not save settings to storage:', err);
    }
    updateTheme();
  }

  /**
   * Update Form UI from currentSettings state
   */
  function updateUIFromSettings() {
    const isEnabled = Boolean(currentSettings.enabled);

    if (masterToggle) masterToggle.checked = isEnabled;
    if (replaceLogo) replaceLogo.checked = Boolean(currentSettings.replaceLogo);
    if (replaceMenuIcons) replaceMenuIcons.checked = Boolean(currentSettings.replaceMenuIcons);
    if (replaceFavicon) replaceFavicon.checked = Boolean(currentSettings.replaceFavicon);
    if (replacePostWithTweet) replacePostWithTweet.checked = Boolean(currentSettings.replacePostWithTweet);
    if (replaceRepostWithRetweet) replaceRepostWithRetweet.checked = Boolean(currentSettings.replaceRepostWithRetweet);
    if (replacePremiumWithBlue) replacePremiumWithBlue.checked = Boolean(currentSettings.replacePremiumWithBlue);
    if (hideGrok) hideGrok.checked = Boolean(currentSettings.hideGrok);
    if (hidePremiumUpsell) hidePremiumUpsell.checked = Boolean(currentSettings.hidePremiumUpsell);

    // Toggle disabled state on all child switches & color chips
    childInputs.forEach(input => {
      if (input) input.disabled = !isEnabled;
    });
    colorChips.forEach(chip => {
      chip.disabled = !isEnabled;
    });

    // Toggle disabled class on content area
    if (contentArea) {
      contentArea.classList.toggle('is-disabled', !isEnabled);
    }

    // Accent color
    const activeColor = currentSettings.accentColor || '#1DA1F2';
    colorChips.forEach(chip => {
      if (chip.getAttribute('data-color').toLowerCase() === activeColor.toLowerCase()) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    updateTheme();
  }

  /**
   * Update theme color and master status label in popup
   */
  function updateTheme() {
    const isEnabled = Boolean(currentSettings.enabled);
    const color = currentSettings.accentColor || '#1DA1F2';

    document.documentElement.style.setProperty('--primary-color', color);

    if (masterStatusLabel) {
      if (isEnabled) {
        masterStatusLabel.textContent = 'ENABLED';
        masterStatusLabel.classList.remove('disabled');
      } else {
        masterStatusLabel.textContent = 'DISABLED';
        masterStatusLabel.classList.add('disabled');
      }
    }
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================

  if (masterToggle) {
    masterToggle.addEventListener('change', async () => {
      currentSettings.enabled = masterToggle.checked;
      updateUIFromSettings();
      await saveSettings();
    });
  }

  if (replaceLogo) {
    replaceLogo.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replaceLogo = replaceLogo.checked;
      await saveSettings();
    });
  }

  if (replaceMenuIcons) {
    replaceMenuIcons.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replaceMenuIcons = replaceMenuIcons.checked;
      await saveSettings();
    });
  }

  if (replaceFavicon) {
    replaceFavicon.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replaceFavicon = replaceFavicon.checked;
      currentSettings.replaceTitle = replaceFavicon.checked;
      await saveSettings();
    });
  }

  if (replacePostWithTweet) {
    replacePostWithTweet.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replacePostWithTweet = replacePostWithTweet.checked;
      await saveSettings();
    });
  }

  if (replaceRepostWithRetweet) {
    replaceRepostWithRetweet.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replaceRepostWithRetweet = replaceRepostWithRetweet.checked;
      await saveSettings();
    });
  }

  if (replacePremiumWithBlue) {
    replacePremiumWithBlue.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.replacePremiumWithBlue = replacePremiumWithBlue.checked;
      await saveSettings();
    });
  }

  if (hideGrok) {
    hideGrok.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.hideGrok = hideGrok.checked;
      await saveSettings();
    });
  }

  if (hidePremiumUpsell) {
    hidePremiumUpsell.addEventListener('change', async () => {
      if (!currentSettings.enabled) return;
      currentSettings.hidePremiumUpsell = hidePremiumUpsell.checked;
      await saveSettings();
    });
  }

  // Color preset chips
  colorChips.forEach(chip => {
    chip.addEventListener('click', async () => {
      if (!currentSettings.enabled) return;
      const selectedColor = chip.getAttribute('data-color');
      currentSettings.accentColor = selectedColor;

      colorChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      updateTheme();
      await saveSettings();
    });
  });

  // Dynamic Manifest Version
  const metaVersion = document.getElementById('metaVersion');
  if (metaVersion && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) {
    const manifest = chrome.runtime.getManifest();
    if (manifest && manifest.version) {
      metaVersion.textContent = `Version: ${manifest.version}`;
    }
  }

  // Initial load
  await loadSettings();
});
