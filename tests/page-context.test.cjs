const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptPath = path.join(__dirname, '..', 'page-context.js');
const source = fs.readFileSync(scriptPath, 'utf8');
const context = vm.createContext({ URL });
vm.runInContext(source, context, { filename: scriptPath });
const pageContext = context.StreamdashPageContext;

const documentWithLiveMarker = {
  querySelector: () => ({ localName: 'ytp-live' }),
};
const documentWithoutLiveMarker = {
  querySelector: () => null,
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
