const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const scriptPath = path.join(__dirname, '..', 'chat-state.js');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(scriptPath, 'utf8'), context, {
  filename: scriptPath,
});
const chatState = context.StreamdashChatState;

const messages = [
  { id: '1', author: 'Ari', text: 'Hola chat', amount: '', kind: 'message' },
  { id: '2', author: 'Bea', text: 'Gracias', amount: '€5', kind: 'paid' },
  { id: '3', author: 'Cris', text: 'Se unió', amount: '', kind: 'membership' },
];

test('classifies paid contributions and memberships separately', () => {
  assert.equal(chatState.classifyRenderer('yt-live-chat-text-message-renderer'), 'message');
  assert.equal(chatState.classifyRenderer('yt-live-chat-paid-message-renderer'), 'paid');
  assert.equal(chatState.classifyRenderer('yt-live-chat-paid-sticker-renderer'), 'paid');
  assert.equal(chatState.classifyRenderer('yt-live-chat-membership-item-renderer'), 'membership');
});

test('filters all messages, paid messages, and memberships independently', () => {
  assert.deepEqual(chatState.filterMessages(messages).map((message) => message.id), ['1', '2', '3']);
  assert.deepEqual(
    chatState.filterMessages(messages, 'paid').map((message) => message.id),
    ['2']
  );
  assert.deepEqual(
    chatState.filterMessages(messages, 'membership').map((message) => message.id),
    ['3']
  );
});

test('searches recent message text, author names, and contribution amounts case-insensitively', () => {
  assert.deepEqual(chatState.filterMessages(messages, 'all', 'HOLA').map((message) => message.id), ['1']);
  assert.deepEqual(chatState.filterMessages(messages, 'all', 'bea').map((message) => message.id), ['2']);
  assert.deepEqual(chatState.filterMessages(messages, 'all', '€5').map((message) => message.id), ['2']);
  assert.deepEqual(chatState.filterMessages(messages, 'paid', 'se unió'), []);
});

test('merges observed messages by ID and retains only the newest bounded entries', () => {
  const updated = { id: '2', author: 'Bea', text: 'Gracias de nuevo', amount: '€5', kind: 'paid' };
  const recent = Array.from(
    chatState.mergeRecentMessages(
      [messages[0], messages[1]],
      [updated, messages[2]],
      2
    )
  );

  assert.equal(recent.length, 2);
  assert.deepEqual(recent.map((message) => message.id), ['2', '3']);
  assert.equal(recent[0].text, 'Gracias de nuevo');
  assert.equal(chatState.maximumMessages, 100);
});

test('preserves DOM observation order when a scan repeats evicted messages', () => {
  const observed = Array.from({ length: 101 }, (_, index) => ({
    id: String(index + 1),
    author: `Author ${index + 1}`,
    text: `Message ${index + 1}`,
    amount: '',
    kind: 'message',
  }));
  const buffer = chatState.createMessageBuffer();

  buffer.capture(observed);
  const recent = Array.from(buffer.capture(observed), (message) => message.id);

  assert.deepEqual(recent, observed.slice(1).map((message) => message.id));
});

test('pause freezes the captured list and resume accepts newly observed messages', () => {
  const buffer = chatState.createMessageBuffer(3);
  buffer.capture([messages[0]]);
  buffer.pause();

  assert.equal(buffer.isPaused(), true);
  assert.deepEqual(Array.from(buffer.snapshot(), (message) => message.id), ['1']);
  assert.deepEqual(
    Array.from(buffer.capture([messages[1]]), (message) => message.id),
    ['1']
  );

  buffer.resume();
  assert.equal(buffer.isPaused(), false);
  assert.deepEqual(
    Array.from(buffer.capture([messages[1]]), (message) => message.id),
    ['1', '2']
  );
});
