/**
 * Real Twitter - Classic 2023 Twitter Revert
 * Content Script (Runs at document_start)
 */

(function () {
  'use strict';

  // Default configuration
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

  let currentSettings = { ...DEFAULT_SETTINGS };

  // Authentic Larry the Bird SVG path data
  const TWITTER_BIRD_PATH = "M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.868-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.392.106-.803.162-1.227.162-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.323 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z";

  // Twitter Bird Data URI for Favicon
  const TWITTER_BIRD_SVG_DATA_URI = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%231DA1F2"><path d="${TWITTER_BIRD_PATH}"/></svg>`;

  // Authentic Classic 2023 Twitter Menu Icons (Home, Chat/Messages & Bookmarks)
  const ICON_INNER_PATHS = {
    home: {
      outline: `<g><path d="M12 1.696L.622 8.807l1.06 1.696L3 9.679V19.5C3 20.881 4.119 22 5.5 22h13c1.381 0 2.5-1.119 2.5-2.5V9.679l1.318.824 1.06-1.696L12 1.696zM18.5 19.5a.5.5 0 0 1-.5.5H5.5a.5.5 0 0 1-.5-.5V8.429l7-4.375 7 4.375V19.5z" fill="currentColor"/><circle cx="12" cy="13.5" r="2.5" fill="currentColor"/></g>`,
      filled: `<g><path d="M12 1.696L.622 8.807l1.06 1.696L3 9.679V19.5C3 20.881 4.119 22 5.5 22h13c1.381 0 2.5-1.119 2.5-2.5V9.679l1.318.824 1.06-1.696L12 1.696zM12 16.5c-1.933 0-3.5-1.567-3.5-3.5s1.567-3.5 3.5-3.5 3.5 1.567 3.5 3.5-1.567 3.5-3.5 3.5z" fill="currentColor"/></g>`
    },
    messages: {
      outline: `<g><path d="M1.998 5.5c0-.829.672-1.5 1.5-1.5h17c.828 0 1.5.671 1.5 1.5v13c0 .828-.672 1.5-1.5 1.5h-17c-.828 0-1.5-.672-1.5-1.5v-13zm2.022.5l7.98 5.699L19.98 6H4.02zm15.98 2.222l-7.42 5.3a1 1 0 0 1-1.16 0l-7.42-5.3V18h16V8.222z" fill="currentColor"/></g>`,
      filled: `<g><path d="M1.998 5.5c0-.829.672-1.5 1.5-1.5h17c.828 0 1.5.671 1.5 1.5v13c0 .828-.672 1.5-1.5 1.5h-17c-.828 0-1.5-.672-1.5-1.5v-13zm17.98 2.222l-7.42 5.3a1 1 0 0 1-1.16 0l-7.42-5.3V18h16V7.722zM4.02 6l7.98 5.699L19.98 6H4.02z" fill="currentColor"/></g>`
    },
    bookmarks: {
      outline: `<g><path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z" fill="currentColor"/></g>`,
      filled: `<g><path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z" fill="currentColor"/></g>`
    }
  };

  // =========================================================================
  // 1. Settings & Storage Management
  // =========================================================================

  async function loadSettings() {
    try {
      if (chrome.storage && chrome.storage.sync) {
        const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
        currentSettings = { ...DEFAULT_SETTINGS, ...stored };
      } else if (chrome.storage && chrome.storage.local) {
        const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
        currentSettings = { ...DEFAULT_SETTINGS, ...stored };
      }
    } catch (e) {
      console.warn('[Real Twitter] Could not load stored settings, using defaults.', e);
    }
    applySettingsToDOM();
  }

  function applySettingsToDOM() {
    if (!document.documentElement) return;

    const color = currentSettings.accentColor || '#1DA1F2';
    document.documentElement.style.setProperty('--real-twitter-blue', color);
    document.documentElement.style.setProperty('--real-twitter-blue-hover', adjustColorBrightness(color, -15));
    document.documentElement.style.setProperty('--real-twitter-blue-subtle', hexToRgba(color, 0.1));
    document.documentElement.style.setProperty('--real-twitter-blue-glow', hexToRgba(color, 0.25));

    // Also override standard theme CSS variables
    document.documentElement.style.setProperty('--color-primary', color);
    document.documentElement.style.setProperty('--theme-color', color);
    document.documentElement.style.setProperty('--accent-color', color);

    if (document.body) {
      document.body.classList.toggle('real-twitter-hide-grok', Boolean(currentSettings.enabled && currentSettings.hideGrok));
      document.body.classList.toggle('real-twitter-hide-premium-upsell', Boolean(currentSettings.enabled && currentSettings.hidePremiumUpsell));
      document.body.classList.toggle('real-twitter-menu-icons-enabled', Boolean(currentSettings.enabled && currentSettings.replaceMenuIcons));
    }

    if (currentSettings.enabled) {
      if (currentSettings.replaceTitle) updateTitle();
      if (currentSettings.replaceFavicon) updateFavicon();
      if (currentSettings.replaceLogo) replaceLogos();
      updateActiveNavigationHighlights();
      if (currentSettings.replaceMenuIcons) replaceMenuNavigationIcons();
      syncTwitterDisplayColor();
      processTextInTree(document.body || document.documentElement);
    }
  }

  if (chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' || area === 'local') {
        for (const key in changes) {
          if (changes[key]) {
            currentSettings[key] = changes[key].newValue;
          }
        }
        applySettingsToDOM();
      }
    });
  }

  // =========================================================================
  // 2. Favicon Watcher
  // =========================================================================

  function updateFavicon() {
    if (!currentSettings.enabled || !currentSettings.replaceFavicon) return;

    const iconLinks = document.querySelectorAll("link[rel*='icon'], link[rel='apple-touch-icon']");
    if (iconLinks.length === 0) {
      const link = document.createElement('link');
      link.rel = 'shortcut icon';
      link.type = 'image/svg+xml';
      link.href = TWITTER_BIRD_SVG_DATA_URI;
      (document.head || document.documentElement).appendChild(link);
      return;
    }

    iconLinks.forEach(link => {
      if (link.href !== TWITTER_BIRD_SVG_DATA_URI) {
        link.type = 'image/svg+xml';
        link.href = TWITTER_BIRD_SVG_DATA_URI;
      }
    });
  }

  // =========================================================================
  // 3. Document Title Watcher
  // =========================================================================

  let isUpdatingTitle = false;
  function updateTitle() {
    if (!currentSettings.enabled || !currentSettings.replaceTitle) return;
    if (isUpdatingTitle) return;

    const title = document.title;
    if (!title) return;

    let newTitle = title;

    if (newTitle.includes(' / X')) {
      newTitle = newTitle.replace(/\s*\/\s*X\b/g, ' / Twitter');
    } else if (newTitle.endsWith('X')) {
      newTitle = newTitle.replace(/\bX$/, 'Twitter');
    }

    newTitle = newTitle.replace(/^(\(\d+\)\s*)X\b/g, '$1Twitter');

    if (currentSettings.replacePostWithTweet) {
      newTitle = newTitle.replace(/\bPosts\b/g, 'Tweets');
      newTitle = newTitle.replace(/\bPost\b/g, 'Tweet');
    }

    if (newTitle !== title) {
      isUpdatingTitle = true;
      document.title = newTitle;
      setTimeout(() => { isUpdatingTitle = false; }, 20);
    }
  }

  // =========================================================================
  // 4. Logo & Splash Screen Replacement
  // =========================================================================

  function replaceLogos() {
    if (!currentSettings.enabled || !currentSettings.replaceLogo) return;

    const color = currentSettings.accentColor || '#1DA1F2';

    const logoLinks = document.querySelectorAll(
      'header[role="banner"] h1 a[href="/home"], ' +
      'header[role="banner"] h1 a, ' +
      'header[role="banner"] a[aria-label="X"], ' +
      'header[role="banner"] a[aria-label="Twitter"], ' +
      'a[data-testid="AppTabBar_Home_Link_Logo"], ' +
      'div[data-testid="TopNavBar"] a[aria-label="X"], ' +
      'div[data-testid="TopNavBar"] a[aria-label="Twitter"]'
    );

    logoLinks.forEach(link => {
      // Remove any accidental custom nav icon inside logo link
      const strayCustomIcons = link.querySelectorAll('.real-twitter-custom-nav-icon');
      strayCustomIcons.forEach(icon => icon.remove());
      link.classList.remove('real-twitter-has-custom-icon');

      if (link.getAttribute('aria-label') === 'X') {
        link.setAttribute('aria-label', 'Twitter');
      }

      const svg = link.querySelector('svg:not(.real-twitter-custom-nav-icon)');
      if (svg) {
        svg.style.display = 'inline-block';
        svg.style.fill = color;
        svg.style.color = color;
        if (svg.getAttribute('data-real-twitter-bird') !== 'true') {
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          svg.style.width = '32px';
          svg.style.height = '32px';
          svg.innerHTML = `<g><path d="${TWITTER_BIRD_PATH}"></path></g>`;
          svg.setAttribute('data-real-twitter-bird', 'true');
        }
      }
    });

    const splashSvgs = document.querySelectorAll('#placeholder svg, div[data-testid="splashScreen"] svg');
    splashSvgs.forEach(svg => {
      if (!svg.classList.contains('real-twitter-splash-applied')) {
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.style.fill = color;
        svg.innerHTML = `<g><path d="${TWITTER_BIRD_PATH}"></path></g>`;
        svg.classList.add('real-twitter-splash-bird', 'real-twitter-splash-applied');
      } else {
        svg.style.fill = color;
      }
    });
  }

  // =========================================================================
  // 5. Active Navigation Item Highlighter (Single Active Route Only)
  // =========================================================================

  function isLinkActive(link) {
    if (!link) return false;
    const activeType = getActiveNavType();
    const href = (link.getAttribute('href') || '').toLowerCase();
    const testId = link.getAttribute('data-testid') || '';
    const ariaLabel = (link.getAttribute('aria-label') || '').toLowerCase();
    const currentPath = (window.location.pathname || '').toLowerCase();

    if (link.classList.contains('real-twitter-active-nav') || link.getAttribute('aria-current') === 'page') {
      return true;
    }

    if (activeType === 'home' && (href === '/home' || href === '/' || testId === 'AppTabBar_Home_Link' || ariaLabel.includes('home'))) return true;
    if (activeType === 'explore' && (href.startsWith('/explore') || href.startsWith('/search') || testId === 'AppTabBar_Explore_Link' || ariaLabel.includes('explore') || ariaLabel.includes('search'))) return true;
    if (activeType === 'notifications' && (href.startsWith('/notifications') || testId === 'AppTabBar_Notifications_Link' || ariaLabel.includes('notification'))) return true;
    if (activeType === 'messages' && (href.startsWith('/messages') || href.startsWith('/i/chat') || testId === 'AppTabBar_DirectMessage_Link' || ariaLabel.includes('message') || ariaLabel.includes('chat'))) return true;
    if (activeType === 'bookmarks' && (href.startsWith('/i/bookmarks') || testId === 'AppTabBar_Bookmarks_Link' || ariaLabel.includes('bookmark'))) return true;
    if (activeType === 'lists' && (href.includes('/lists') || ariaLabel.includes('list'))) return true;
    if (activeType === 'grok' && (href.startsWith('/i/grok') || testId === 'AppTabBar_Grok_Link' || ariaLabel.includes('grok'))) return true;
    if (testId === 'AppTabBar_Profile_Link' && href && href !== '#' && href === currentPath) return true;

    return false;
  }

  function getActiveNavType() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p === '/' || p === '/home') return 'home';
    if (p.startsWith('/explore') || p.startsWith('/search') || p.startsWith('/i/trends')) return 'explore';
    if (p.startsWith('/notifications')) return 'notifications';
    if (p.startsWith('/messages') || p.startsWith('/i/chat') || p.startsWith('/i/direct_messages')) return 'messages';
    if (p.startsWith('/i/bookmarks')) return 'bookmarks';
    if (p.startsWith('/i/grok')) return 'grok';
    if (p.startsWith('/i/premium') || p.startsWith('/i/verified')) return 'premium';
    if (p.startsWith('/i/lists') || p.startsWith('/lists') || p.includes('/lists')) return 'lists';
    if (p.startsWith('/i/connect_people')) return 'follow';
    return 'other';
  }

  function updateActiveNavigationHighlights() {
    if (!currentSettings.enabled) return;

    const activeType = getActiveNavType();
    const currentPath = (window.location.pathname || '').toLowerCase();
    const navLinks = document.querySelectorAll('header[role="banner"] nav a, header[role="banner"] nav button, nav[role="navigation"] a');

    navLinks.forEach(link => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      const testId = link.getAttribute('data-testid') || '';
      const ariaLabel = (link.getAttribute('aria-label') || '').toLowerCase();

      let isActive = false;

      if (activeType === 'home') {
        isActive = (href === '/home' || href === '/' || testId === 'AppTabBar_Home_Link' || ariaLabel === 'home');
      } else if (activeType === 'explore') {
        isActive = (href.startsWith('/explore') || testId === 'AppTabBar_Explore_Link' || ariaLabel.includes('explore') || ariaLabel.includes('search'));
      } else if (activeType === 'notifications') {
        isActive = (href.startsWith('/notifications') || testId === 'AppTabBar_Notifications_Link' || ariaLabel.includes('notification'));
      } else if (activeType === 'messages') {
        isActive = (href.startsWith('/messages') || href.startsWith('/i/chat') || testId === 'AppTabBar_DirectMessage_Link' || ariaLabel.includes('message') || ariaLabel.includes('chat'));
      } else if (activeType === 'bookmarks') {
        isActive = (href.startsWith('/i/bookmarks') || testId === 'AppTabBar_Bookmarks_Link' || ariaLabel.includes('bookmark'));
      } else if (activeType === 'grok') {
        isActive = (href.startsWith('/i/grok') || testId === 'AppTabBar_Grok_Link' || ariaLabel.includes('grok'));
      } else if (activeType === 'follow') {
        isActive = (href.startsWith('/i/connect_people') || ariaLabel.includes('follow') || ariaLabel.includes('connect'));
      } else if (activeType === 'lists') {
        isActive = (href.includes('/lists') || ariaLabel.includes('list'));
      } else {
        if (testId === 'AppTabBar_Profile_Link') {
          const profileHref = (link.getAttribute('href') || '').toLowerCase();
          if (profileHref && profileHref !== '#' && profileHref === currentPath) {
            isActive = true;
          }
        }
      }

      link.classList.toggle('real-twitter-active-nav', isActive);

      // Reset inline colors so pure CSS handles active and hover states cleanly
      const span = link.querySelector('span');
      const svg = link.querySelector('svg:not(.real-twitter-custom-nav-icon)');
      const customSvg = link.querySelector('.real-twitter-custom-nav-icon');
      if (span) {
        span.style.color = '';
      }
      if (svg) {
        svg.style.color = '';
        svg.style.fill = '';
      }
      if (customSvg) {
        customSvg.style.color = '';
        customSvg.style.fill = '';
      }
    });
  }

  // =========================================================================
  // 6. Left Menu Classic 2023 Twitter Icons (Home, Chat/Messages & Bookmarks)
  // =========================================================================

  const NAV_CONFIGS = [
    {
      type: 'home',
      selectors: [
        'header[role="banner"] nav a[data-testid="AppTabBar_Home_Link"]',
        'header[role="banner"] nav a[href="/home"]',
        'nav[role="navigation"] a[data-testid="AppTabBar_Home_Link"]',
        'nav[role="navigation"] a[href="/home"]'
      ]
    },
    {
      type: 'messages',
      selectors: [
        'header[role="banner"] nav a[data-testid="AppTabBar_DirectMessage_Link"]',
        'header[role="banner"] nav a[href="/messages"]',
        'header[role="banner"] nav a[href="/i/chat"]',
        'header[role="banner"] nav a[href="/i/direct_messages"]',
        'nav[role="navigation"] a[data-testid="AppTabBar_DirectMessage_Link"]',
        'nav[role="navigation"] a[href="/messages"]',
        'nav[role="navigation"] a[href="/i/chat"]'
      ]
    },
    {
      type: 'bookmarks',
      selectors: [
        'header[role="banner"] nav a[data-testid="AppTabBar_Bookmarks_Link"]',
        'header[role="banner"] nav a[href="/i/bookmarks"]',
        'nav[role="navigation"] a[data-testid="AppTabBar_Bookmarks_Link"]',
        'nav[role="navigation"] a[href="/i/bookmarks"]'
      ]
    }
  ];

  function replaceMenuNavigationIcons() {
    if (!currentSettings.enabled || !currentSettings.replaceMenuIcons) {
      document.querySelectorAll('.real-twitter-custom-nav-icon').forEach(el => el.remove());
      document.querySelectorAll('.real-twitter-has-custom-icon').forEach(el => el.classList.remove('real-twitter-has-custom-icon'));
      return;
    }

    // Clean up any custom icons on elements that are not in NAV_CONFIGS
    const allowedTypes = new Set(NAV_CONFIGS.map(c => c.type));
    document.querySelectorAll('.real-twitter-custom-nav-icon').forEach(icon => {
      const type = icon.getAttribute('data-icon-type');
      if (!allowedTypes.has(type)) {
        const link = icon.closest('a, button');
        if (link) link.classList.remove('real-twitter-has-custom-icon');
        icon.remove();
      }
    });

    NAV_CONFIGS.forEach(config => {
      const items = document.querySelectorAll(config.selectors.join(', '));
      items.forEach(link => {
        // Strict guard: Never touch header h1 (top logo)
        if (link.closest('h1') || link.getAttribute('data-testid') === 'AppTabBar_Home_Link_Logo') {
          const stray = link.querySelector('.real-twitter-custom-nav-icon');
          if (stray) stray.remove();
          link.classList.remove('real-twitter-has-custom-icon');
          return;
        }

        const origSvg = link.querySelector('svg:not(.real-twitter-custom-nav-icon)');
        if (!origSvg) return;

        const parent = origSvg.parentElement;
        if (!parent) return;

        link.classList.add('real-twitter-has-custom-icon');

        let customSvg = parent.querySelector('.real-twitter-custom-nav-icon');
        if (!customSvg) {
          customSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          customSvg.setAttribute('viewBox', '0 0 24 24');
          customSvg.setAttribute('aria-hidden', 'true');
          customSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
          customSvg.classList.add('real-twitter-custom-nav-icon');
          parent.appendChild(customSvg);
        }

        const active = isLinkActive(link);
        const state = active ? 'filled' : 'outline';
        const targetHtml = ICON_INNER_PATHS[config.type] ? ICON_INNER_PATHS[config.type][state] : null;

        if (targetHtml && (customSvg.getAttribute('data-icon-type') !== config.type || customSvg.getAttribute('data-icon-state') !== state)) {
          customSvg.innerHTML = targetHtml;
          customSvg.setAttribute('data-icon-type', config.type);
          customSvg.setAttribute('data-icon-state', state);
        }
      });
    });
  }

  // =========================================================================
  // 7. Safe Text & Terminology Replacements
  // =========================================================================

  const processedNodes = new WeakSet();

  function isEditableOrCode(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) return false;
    const tagName = element.tagName.toUpperCase();
    if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'PRE' || tagName === 'CODE' || tagName === 'SCRIPT' || tagName === 'STYLE') {
      return true;
    }
    if (element.isContentEditable || element.getAttribute('contenteditable') === 'true') {
      return true;
    }
    if (
      element.closest('[data-testid="tweetTextarea_0"]') || 
      element.closest('[data-testid="tweetTextarea_0_label"]') || 
      element.closest('[data-testid="dmComposerTextInput"]') ||
      element.closest('[data-testid="tweetText"]')
    ) {
      return true;
    }
    return false;
  }

  function transformText(text) {
    if (!text || typeof text !== 'string') return text;

    let modified = text;

    if (currentSettings.replacePostWithTweet) {
      modified = modified.replace(/\bPost your reply\b/g, 'Tweet your reply');
      modified = modified.replace(/\bPost all\b/g, 'Tweet all');
      modified = modified.replace(/\bDrafts \(Posts\)\b/g, 'Drafts (Tweets)');
      modified = modified.replace(/\bPosts\b/g, 'Tweets');
      modified = modified.replace(/\bposts\b/g, 'tweets');
      modified = modified.replace(/\bPOST\b/g, 'TWEET');
      modified = modified.replace(/\bPost\b/g, 'Tweet');
      modified = modified.replace(/\bpost\b/g, 'tweet');
    }

    if (currentSettings.replaceRepostWithRetweet) {
      modified = modified.replace(/\bReposted\b/g, 'Retweeted');
      modified = modified.replace(/\breposted\b/g, 'retweeted');
      modified = modified.replace(/\bReposts\b/g, 'Retweets');
      modified = modified.replace(/\breposts\b/g, 'retweets');
      modified = modified.replace(/\bRepost\b/g, 'Retweet');
      modified = modified.replace(/\brepost\b/g, 'retweet');
      modified = modified.replace(/\bQuote\b/g, 'Quote Tweet');
    }

    if (currentSettings.replacePremiumWithBlue) {
      modified = modified.replace(/\bX Premium\b/g, 'Twitter Blue');
      modified = modified.replace(/\bSubscribe to Premium\b/g, 'Get Twitter Blue');
      modified = modified.replace(/\bPremium\+\b/g, 'Twitter Blue+');
    }

    modified = modified.replace(/\bX for Android\b/g, 'Twitter for Android');
    modified = modified.replace(/\bX for iPhone\b/g, 'Twitter for iPhone');
    modified = modified.replace(/\bX Web App\b/g, 'Twitter Web App');
    modified = modified.replace(/\bWhat is happening\?!\b/g, "What's happening?");

    return modified;
  }

  function processTextInTree(rootElement) {
    if (!currentSettings.enabled || !rootElement) return;

    if (isEditableOrCode(rootElement)) return;

    const walker = document.createTreeWalker(
      rootElement,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (!node || !node.parentNode) return NodeFilter.FILTER_REJECT;
          if (processedNodes.has(node)) return NodeFilter.FILTER_REJECT;
          if (isEditableOrCode(node.parentNode)) return NodeFilter.FILTER_REJECT;
          
          const val = node.nodeValue;
          if (!val || val.trim().length === 0) return NodeFilter.FILTER_REJECT;

          if (/Post|Repost|Premium|X for|happening/i.test(val)) {
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_SKIP;
        }
      }
    );

    let currentNode;
    while ((currentNode = walker.nextNode())) {
      const original = currentNode.nodeValue;
      const transformed = transformText(original);
      if (transformed !== original) {
        currentNode.nodeValue = transformed;
      }
      processedNodes.add(currentNode);
    }

    updateAriaLabels(rootElement);
  }

  function updateAriaLabels(root) {
    const elementsWithAria = root.querySelectorAll('[aria-label]');
    elementsWithAria.forEach(el => {
      const label = el.getAttribute('aria-label');
      if (label && /Post|Repost|Premium|X\b/i.test(label)) {
        const newLabel = transformText(label);
        if (newLabel !== label) {
          el.setAttribute('aria-label', newLabel);
        }
      }
    });

    const inputs = root.querySelectorAll('input[placeholder], textarea[placeholder]');
    inputs.forEach(input => {
      const placeholder = input.getAttribute('placeholder');
      if (placeholder && /Post|happening/i.test(placeholder)) {
        const newPlaceholder = transformText(placeholder);
        if (newPlaceholder !== placeholder) {
          input.setAttribute('placeholder', newPlaceholder);
        }
      }
    });
  }

  // =========================================================================
  // 8. Twitter/X Native Display Settings Color Synchronizer
  // =========================================================================

  /**
   * Maps Real Twitter accent color to native Twitter/X display color index (0 to 5):
   * Index 0: Blue (#1DA1F2, #1B95E0, #00ACEE, #1D9BF0)
   * Index 1: Yellow (#FFD400)
   * Index 2: Pink (#F91880, #E0245E)
   * Index 3: Purple (#794BC4, #7856FF)
   * Index 4: Orange (#F45D22, #FF7A00)
   * Index 5: Green (#17BF63, #00BA7C)
   */
  function getTwitterNativeColorIndex(hexColor) {
    if (!hexColor) return 0;
    const hex = String(hexColor).toUpperCase();
    if (hex === '#FFD400' || hex === '#FFD21E' || hex.includes('YELLOW')) return 1;
    if (hex === '#F91880' || hex === '#E0245E' || hex.includes('PINK')) return 2;
    if (hex === '#794BC4' || hex === '#7856FF' || hex.includes('PURPLE') || hex.includes('VIOLET')) return 3;
    if (hex === '#F45D22' || hex === '#FF7A00' || hex === '#FF8C00' || hex.includes('ORANGE')) return 4;
    if (hex === '#17BF63' || hex === '#00BA7C' || hex.includes('GREEN')) return 5;
    return 0; // Default to Classic Twitter Blue (Index 0)
  }

  function syncTwitterDisplayColor() {
    if (!currentSettings.enabled) return;
    const targetIndex = getTwitterNativeColorIndex(currentSettings.accentColor);

    // Look for Twitter's native color selector radio elements (when in /settings/display or Display modal)
    const colorRadioSelectors = [
      '[aria-label="Color"] [role="radio"]',
      'div[role="radiogroup"] [role="radio"]',
      '[data-testid="displaySettingColor"] [role="radio"]',
      'fieldset[aria-label*="Color"] [role="radio"]',
      'div[aria-label*="Color"] [role="radio"]'
    ];

    try {
      const colorRadios = document.querySelectorAll(colorRadioSelectors.join(','));
      if (colorRadios && colorRadios.length >= 6) {
        const targetRadio = colorRadios[targetIndex];
        if (targetRadio && targetRadio.getAttribute('aria-checked') !== 'true') {
          targetRadio.click();
        }
      }
    } catch (e) {}
  }

  // =========================================================================
  // 9. Color Helpers
  // =========================================================================

  function adjustColorBrightness(hex, percent) {
    let num = parseInt(hex.replace('#', ''), 16);
    let r = (num >> 16) + Math.round(255 * (percent / 100));
    let g = ((num >> 8) & 0x00FF) + Math.round(255 * (percent / 100));
    let b = (num & 0x0000FF) + Math.round(255 * (percent / 100));
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function hexToRgba(hex, alpha) {
    let num = parseInt(hex.replace('#', ''), 16);
    let r = (num >> 16) & 255;
    let g = (num >> 8) & 255;
    let b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // =========================================================================
  // 10. Dynamic Observer & History Navigation Listener for React SPA
  // =========================================================================

  let domBatchTimer = null;
  const pendingNodes = new Set();

  function scheduleBatchProcessing(node) {
    pendingNodes.add(node);
    if (!domBatchTimer) {
      domBatchTimer = requestAnimationFrame(() => {
        pendingNodes.forEach(item => {
          if (item && item.isConnected) {
            processTextInTree(item);
          }
        });
        pendingNodes.clear();
        replaceLogos();
        updateActiveNavigationHighlights();
        if (currentSettings.replaceMenuIcons) {
          replaceMenuNavigationIcons();
        }
        syncTwitterDisplayColor();
        domBatchTimer = null;
      });
    }
  }

  const observer = new MutationObserver((mutations) => {
    if (!currentSettings.enabled) return;

    for (const mutation of mutations) {
      if (mutation.target && (mutation.target.nodeName === 'TITLE' || mutation.target.parentNode?.nodeName === 'TITLE')) {
        updateTitle();
      }

      if (mutation.target && (mutation.target === document.head || mutation.target.nodeName === 'HEAD')) {
        updateFavicon();
      }

      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            scheduleBatchProcessing(node);
          }
        });
      }
    }
  });

  function startObserver() {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: false
    });

    if (document.head) {
      observer.observe(document.head, {
        childList: true,
        subtree: true
      });
    }
  }

  function hookHistoryEvents() {
    const originalPushState = history.pushState;
    history.pushState = function (...args) {
      const ret = originalPushState.apply(this, args);
      setTimeout(() => {
        updateActiveNavigationHighlights();
        if (currentSettings.replaceMenuIcons) replaceMenuNavigationIcons();
        syncTwitterDisplayColor();
        updateTitle();
      }, 50);
      return ret;
    };

    const originalReplaceState = history.replaceState;
    history.replaceState = function (...args) {
      const ret = originalReplaceState.apply(this, args);
      setTimeout(() => {
        updateActiveNavigationHighlights();
        if (currentSettings.replaceMenuIcons) replaceMenuNavigationIcons();
        syncTwitterDisplayColor();
        updateTitle();
      }, 50);
      return ret;
    };

    window.addEventListener('popstate', () => {
      setTimeout(() => {
        updateActiveNavigationHighlights();
        if (currentSettings.replaceMenuIcons) replaceMenuNavigationIcons();
        syncTwitterDisplayColor();
        updateTitle();
      }, 50);
    });

    document.addEventListener('click', () => {
      setTimeout(() => {
        updateActiveNavigationHighlights();
        if (currentSettings.replaceMenuIcons) replaceMenuNavigationIcons();
        syncTwitterDisplayColor();
      }, 60);
    });
  }

  // Initialize
  loadSettings();
  startObserver();
  hookHistoryEvents();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applySettingsToDOM();
    });
  } else {
    applySettingsToDOM();
  }

  window.addEventListener('load', () => {
    applySettingsToDOM();
  });

})();
