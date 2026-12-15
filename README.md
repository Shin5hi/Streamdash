# Streamdash

Streamdash combines a YouTube Live browser extension and a Flutter streaming
dashboard in one repository.

## Repository layout

- The repository root contains the Manifest V3 browser extension. Load the
  repository root as an unpacked extension in Chrome or Chromium.
- `apps/flutter/` contains the Flutter dashboard and OBS overlay. See
  [`apps/flutter/README.md`](apps/flutter/README.md) for setup and usage.

## Run tests

```sh
npm test
cd apps/flutter
flutter test
```

## Browser extension

### Load locally

1. Open `chrome://extensions` in Chrome or Chromium.
2. Enable **Developer mode** and select **Load unpacked**.
3. Select the repository root (the directory containing `manifest.json`).
4. Open a YouTube live video. After changing extension files, reload Streamdash on the extensions page and refresh the video tab.

The same extension works on Linux Chromium and has no native or OS-specific dependencies.

### What works

- Runs on HTTPS YouTube `/watch` and `/live/` video routes, and displays the panel only when the player exposes a recognized live marker.
- Shows the video title and channel name when they are present in the page DOM.
- Keeps up to 100 recently observed chat renderers in a temporary in-memory buffer; search and separate all, paid, and membership filters work on that buffer.
- Pauses chat capture while you read; resuming continues from messages currently exposed by YouTube.
- Copies the current video URL on request.

The panel is read-only. YouTube's native chat remains responsible for sending messages and moderation. The extension does not make network requests, persist chat content, or use extra permissions.

### Permissions and limits

The manifest declares no browser API permissions or `host_permissions`. Its content-script match patterns are restricted to `https://www.youtube.com/watch*` and `https://www.youtube.com/live/*`; Chrome applies its normal site-access controls for those routes.

Live detection and metadata rely on YouTube's page DOM, which may change. If chat is hosted in a separate or isolated frame, its messages are not available to the extension; the buffer includes only messages exposed in the main page while capture is active. Search and filters cannot recover messages that YouTube no longer exposes. There is no OAuth, YouTube Data API integration, chat posting, moderation, bot automation, broadcast control, or live analytics.

### Checks

The extension has no compile or bundling step. Node.js is needed only for the dependency-free tests:

```sh
npm test
```
