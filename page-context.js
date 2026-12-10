(() => {
  const liveMarkerSelector = [
    '#movie_player .ytp-live',
    '#movie_player .ytp-live-badge',
  ].join(', ');

  function parseYouTubeVideoUrl(href) {
    let url;
    try {
      url = new URL(href);
    } catch {
      return null;
    }

    if (url.protocol !== 'https:' || url.hostname !== 'www.youtube.com') {
      return null;
    }

    if (url.pathname === '/watch') {
      const videoId = url.searchParams.get('v');
      return videoId ? { url, videoId } : null;
    }

    const livePath = url.pathname.match(/^\/live\/([^/]+)\/?$/);
    return livePath ? { url, videoId: livePath[1] } : null;
  }

  function isLiveWatchContext(href, doc) {
    if (!parseYouTubeVideoUrl(href) || !doc?.querySelectorAll) return false;

    return [...doc.querySelectorAll(liveMarkerSelector)].some((marker) => {
      if (marker.hidden || marker.getAttribute('aria-hidden') === 'true') {
        return false;
      }

      const style = globalThis.getComputedStyle(marker);
      return (
        marker.getClientRects().length > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        style.visibility !== 'collapse' &&
        style.opacity !== '0'
      );
    });
  }

  function getVideoId(href) {
    return parseYouTubeVideoUrl(href)?.videoId ?? '';
  }

  globalThis.StreamdashPageContext = Object.freeze({
    isLiveWatchContext,
    getVideoId,
  });
})();
