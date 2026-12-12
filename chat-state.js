(() => {
  const maximumMessages = 100;

  function classifyRenderer(tagName) {
    const tag = String(tagName || '').toLowerCase();
    if (tag.includes('membership')) return 'membership';
    if (tag.includes('paid')) return 'paid';
    return 'message';
  }

  function mergeRecentMessages(existing, incoming, limit = maximumMessages) {
    const byId = new Map(existing.map((message) => [message.id, message]));
    for (const message of incoming) {
      byId.delete(message.id);
      byId.set(message.id, message);
    }

    return [...byId.values()].slice(-Math.max(1, limit));
  }

  function filterMessages(messages, filter = 'all', query = '') {
    const normalizedQuery = String(query).trim().toLocaleLowerCase();

    return messages.filter((message) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'paid' && message.kind === 'paid') ||
        (filter === 'membership' && message.kind === 'membership');
      if (!matchesFilter) return false;
      if (!normalizedQuery) return true;

      return [message.author, message.text, message.amount]
        .some((value) => String(value || '').toLocaleLowerCase().includes(normalizedQuery));
    });
  }

  function createMessageBuffer(limit = maximumMessages) {
    let paused = false;
    let recentMessages = [];

    return Object.freeze({
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      reset() {
        paused = false;
        recentMessages = [];
      },
      isPaused() {
        return paused;
      },
      snapshot() {
        return recentMessages;
      },
      capture(incoming) {
        if (!paused) {
          recentMessages = mergeRecentMessages(recentMessages, incoming, limit);
        }
        return recentMessages;
      },
    });
  }

  globalThis.StreamdashChatState = Object.freeze({
    classifyRenderer,
    mergeRecentMessages,
    filterMessages,
    createMessageBuffer,
    maximumMessages,
  });
})();
