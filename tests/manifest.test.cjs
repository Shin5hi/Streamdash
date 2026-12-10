const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const extensionPath = path.join(__dirname, '..');
const manifest = JSON.parse(
  fs.readFileSync(path.join(extensionPath, 'manifest.json'), 'utf8')
);

test('uses Manifest V3 and only matches YouTube video routes', () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.content_scripts[0].matches, [
    'https://www.youtube.com/watch*',
    'https://www.youtube.com/live/*',
  ]);
  assert.equal(manifest.permissions, undefined);
  assert.equal(manifest.host_permissions, undefined);
});

test('all packaged content scripts exist', () => {
  for (const script of manifest.content_scripts[0].js) {
    assert.equal(fs.existsSync(path.join(extensionPath, script)), true, script);
  }
});
