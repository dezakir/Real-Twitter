# Real Twitter - Classic 2023 Twitter Revert

A Google Chrome Extension (Manifest V3) that restores the classic look and feel of Twitter from around 2023 on `x.com` and `twitter.com`.

---

## 🌟 What This Extension Restores

1. **The Iconic Twitter Bird Logo & Favicon**:
   - Replaces the top navigation X logo with the authentic Larry the Bird vector SVG in Twitter Blue (`#1DA1F2`).
   - Restores the classic Twitter blue bird favicon in your browser tabs.
   - Replaces the page title (e.g. `Home / X` $\rightarrow$ `Home / Twitter`).
   - Replaces the loading/splash screen logo.

2. **Authentic Classic Terminology**:
   - **Post** $\rightarrow$ **Tweet** (in buttons, compose boxes, and feeds)
   - **Posts** $\rightarrow$ **Tweets** (in profile counters and tabs)
   - **Repost** $\rightarrow$ **Retweet**
   - **Reposted** $\rightarrow$ **Retweeted**
   - **Quote** $\rightarrow$ **Quote Tweet**
   - **Post your reply** $\rightarrow$ **Tweet your reply**
   - **X Premium** $\rightarrow$ **Twitter Blue**

3. **Authentic Twitter Blue & Modern Color Palette**:
   - Restores primary brand color to Twitter Blue (`#1DA1F2`).
   - Styled pill Tweet buttons with smooth hover and active animations.
   - Verified badges colored in Twitter Blue.

4. **Rich Interactive Settings Popup**:
   - Click the extension icon in Chrome toolbar to customize your experience in real time.
   - Pick your favorite brand color (Classic Blue, Oceanic Blue, Retro Sky Blue, Royal Violet, Sunset Orange, or custom hex).
   - Granular toggles for logos, favicons, text replacements, and optional sidebar tidying (hide Grok / hide subscription promo boxes).

---

## 🚀 How to Install in Google Chrome

1. **Open Chrome Extensions Manager**:
   - In Google Chrome, navigate to `chrome://extensions/` in the address bar.
2. **Enable Developer Mode**:
   - Toggle the **Developer mode** switch in the top right corner.
3. **Load the Extension**:
   - Click the **Load unpacked** button in the top left.
   - Select the `Testing/Real Twitter` (or `/Users/mc/Documents/Project real twitter /Testing /Real Twitter`) folder.
4. **Pin & Test**:
   - Pin **Real Twitter** to your Chrome toolbar.
   - Open [https://x.com](https://x.com) (or refresh any open tab).
   - Enjoy the classic Twitter experience!

---

## 📁 Project Structure

```
Real Twitter/
├── manifest.json                  # Manifest V3 Extension Configuration
├── CHROMEWEBSTORE.md              # Store Listing & Permissions Metadata
├── README.md                      # Installation & Usage Documentation
├── icons/
│   └── twitter-bird.svg           # Master Classic Twitter Bird SVG
├── src/
│   ├── background/
│   │   └── service-worker.js      # Background Lifecycle & Settings Init
│   ├── content/
│   │   ├── content.js             # Real-time SPA DOM, Title & Favicon Engine
│   │   └── styles.css             # High-specificity CSS Theme Overrides
│   └── popup/
│       ├── popup.html             # Settings & Live Preview UI
│       ├── popup.css              # Glassmorphic Twitter Theme Styling
│       └── popup.js               # Reactive Storage & Sync Controller
```

---

## 🔒 Privacy & Performance

- **100% Local**: No external API calls, analytics, or trackers.
- **Fast Execution**: Content script runs at `document_start` to eliminate visual flashing.
- **Safe Typing**: Text replacement engine excludes all input fields, textareas, and composer elements.
