const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptPath = path.join(__dirname, '..', 'page-context.js');
const source = fs.readFileSync(scriptPath, 'utf8');
const context = vm.createContext({
  URL,
  getComputedStyle: (element) => element.computedStyle,
});
vm.runInContext(source, context, { filename: scriptPath });
const pageContext = context.StreamdashPageContext;

function liveMarker(overrides = {}) {
  return {
    hidden: false,
    getAttribute: () => null,
    getClientRects: () => [{}],
    computedStyle: {
      display: 'block',
      visibility: 'visible',
      opacity: '1',
    },
    ...overrides,
  };
}

function documentWithMarkers(markers) {
  return { querySelectorAll: () => markers };
}

const documentWithLiveMarker = documentWithMarkers([liveMarker()]);
const documentWithoutLiveMarker = {
  querySelectorAll: () => [],
};

test('enables only marked YouTube watch and live pages', () => {
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/watch?v=live123',
      documentWithLiveMarker
    ),
    true
  );
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/live/live123',
      documentWithLiveMarker
    ),
    true
  );
});

test('does not activate for a hidden or visually suppressed live badge', () => {
  const hiddenMarkers = [
    liveMarker({ hidden: true }),
    liveMarker({ computedStyle: { display: 'none' } }),
    liveMarker({ computedStyle: { visibility: 'hidden' } }),
    liveMarker({ computedStyle: { visibility: 'collapse' } }),
    liveMarker({ computedStyle: { opacity: '0' } }),
    liveMarker({ getClientRects: () => [] }),
  ];

  for (const marker of hiddenMarkers) {
    assert.equal(
      pageContext.isLiveWatchContext(
        'https://www.youtube.com/watch?v=not-live',
        documentWithMarkers([marker])
      ),
      false
    );
  }
});

test('accepts a visible live marker when another matching badge is hidden', () => {
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/watch?v=live123',
      documentWithMarkers([
        liveMarker({ computedStyle: { display: 'none' } }),
        liveMarker(),
      ])
    ),
    true
  );
});

test('does not activate on Shorts, replays without a live marker, or chat popouts', () => {
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/shorts/clip123',
      documentWithLiveMarker
    ),
    false
  );
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/watch?v=replay123',
      documentWithoutLiveMarker
    ),
    false
  );
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/live_chat?v=live123',
      documentWithLiveMarker
    ),
    false
  );
});

test('requires a secure YouTube origin and a video identifier', () => {
  assert.equal(
    pageContext.isLiveWatchContext(
      'http://www.youtube.com/watch?v=live123',
      documentWithLiveMarker
    ),
    false
  );
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://youtube-nocookie.com/watch?v=live123',
      documentWithLiveMarker
    ),
    false
  );
  assert.equal(
    pageContext.isLiveWatchContext(
      'https://www.youtube.com/watch',
      documentWithLiveMarker
    ),
    false
  );
});

test('extracts IDs from supported live video routes', () => {
  assert.equal(pageContext.getVideoId('https://www.youtube.com/watch?v=abc'), 'abc');
  assert.equal(pageContext.getVideoId('https://www.youtube.com/live/def'), 'def');
  assert.equal(pageContext.getVideoId('https://www.youtube.com/shorts/ghi'), '');
});
