(() => {
  if (window.top !== window) return;

  const pageContext = globalThis.StreamdashPageContext;
  if (!pageContext) return;

  const hostId = 'streamdash-youtube-live';
  const messageSelector = [
    'yt-live-chat-text-message-renderer',
    'yt-live-chat-paid-message-renderer',
    'yt-live-chat-paid-sticker-renderer',
    'yt-live-chat-membership-item-renderer',
  ].join(', ');
  const styleText = `
    :host {
      all: initial;
      color-scheme: dark;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      position: fixed;
      right: 18px;
      bottom: 20px;
      width: min(360px, calc(100vw - 24px));
      z-index: 2147483646;
      color: #e6edf3;
    }
    * { box-sizing: border-box; }
    .panel {
      overflow: hidden;
      border: 1px solid #30363d;
      border-radius: 14px;
      background: rgba(13, 17, 23, .97);
      box-shadow: 0 12px 40px rgba(0, 0, 0, .45);
      backdrop-filter: blur(14px);
    }
    .header {
      align-items: center;
      background: #161b22;
      border-bottom: 1px solid #30363d;
      display: flex;
      justify-content: space-between;
      min-height: 48px;
      padding: 8px 10px 8px 14px;
    }
    .brand { align-items: center; display: flex; gap: 8px; }
    .brand strong { font-size: 13px; letter-spacing: .02em; }
    .live {
      background: #ff453a;
      border-radius: 999px;
      color: white;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: .08em;
      padding: 4px 7px;
    }
    button {
      border: 1px solid #30363d;
      border-radius: 8px;
      background: #21262d;
      color: #e6edf3;
      cursor: pointer;
      font: inherit;
    }
    button:hover { background: #30363d; }
    button:focus-visible { outline: 2px solid #ff6b63; outline-offset: 2px; }
    .collapse { font-size: 18px; line-height: 1; padding: 4px 9px; }
    .body { padding: 12px; }
    .body[hidden] { display: none; }
    .title {
      font-size: 14px;
      font-weight: 700;
      line-height: 1.35;
      margin: 0;
      overflow-wrap: anywhere;
    }
    .channel { color: #8b949e; font-size: 11px; margin: 4px 0 0; }
    .source { color: #8b949e; font-size: 10px; margin: 8px 0 12px; }
    .toolbar { align-items: center; display: flex; gap: 8px; justify-content: space-between; }
    .copy, .filter { font-size: 11px; font-weight: 700; padding: 7px 9px; }
    .count { color: #8b949e; font-size: 10px; text-align: right; }
    .filters { display: flex; gap: 6px; margin: 10px 0 8px; }
    .filter[aria-pressed="true"] { border-color: #ff453a; color: #ff8a83; }
    .messages {
      display: flex;
      flex-direction: column;
      gap: 7px;
      list-style: none;
      margin: 0;
      max-height: min(38vh, 300px);
      overflow: auto;
      padding: 0 3px 0 0;
    }
    .message {
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 9px;
      padding: 8px 9px;
    }
    .message.paid { background: #1d1b14; border-color: #514721; }
    .message-head { align-items: baseline; display: flex; gap: 7px; }
    .author { color: #c9d1d9; font-size: 11px; font-weight: 700; }
    .amount { color: #ffd60a; font-size: 10px; font-weight: 800; }
    .message-text {
      color: #e6edf3;
      font-size: 11px;
      line-height: 1.4;
      margin: 4px 0 0;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
    }
    .empty, .note { color: #8b949e; font-size: 10px; line-height: 1.45; }
    .empty { margin: 12px 2px; }
    .note { border-top: 1px solid #30363d; margin: 10px 0 0; padding-top: 9px; }
    .feedback { color: #7ee787; font-size: 10px; min-height: 14px; margin: 7px 0 0; }
    @media (max-width: 600px) {
      :host { bottom: 10px; right: 10px; width: min(350px, calc(100vw - 20px)); }
    }
  `;

  let host = null;
  let shadow = null;
  let activeVideoId = '';
  let collapsed = false;
  let paidOnly = false;
  let nextMessageId = 0;
  let messageIds = new WeakMap();
  let messages = [];
  let scanTimer = 0;
  let lastMessageSignature = '';

  function readText(element) {
    return element?.innerText?.trim() || element?.textContent?.trim() || '';
  }

  function readMetadata() {
    const title = document.querySelector(
      'ytd-watch-metadata h1 yt-formatted-string, #title h1 yt-formatted-string, #title h1'
    );
    const channel = document.querySelector(
      '#owner #channel-name a, ytd-channel-name a, #channel-name a'
    );
    return {
      title: readText(title) || 'Título no disponible en la página',
      channel: readText(channel) || 'Canal no disponible en la página',
    };
  }

  function readVisibleMessages() {
    const nodes = [...document.querySelectorAll(messageSelector)];
    const currentMessages = nodes.map((node) => {
      let id = messageIds.get(node);
      if (!id) {
        id = `page-message-${++nextMessageId}`;
        messageIds.set(node, id);
      }

      const author = readText(node.querySelector('#author-name')) || 'Usuario';
      const amount = readText(node.querySelector('#purchase-amount'));
      const text = readText(
        node.querySelector('#message, #header-subtext, #content')
      );
      const kind = node.localName || '';

      return {
        id,
        author,
        amount,
        text: text || (amount ? 'Aporte visible en el chat' : ''),
        paid: kind.includes('paid') || kind.includes('membership'),
      };
    }).filter((message) => message.text || message.amount);

    messages = currentMessages.slice(-40);
    return messages;
  }

  function createHost() {
    host = document.createElement('div');
    host.id = hostId;
    shadow = host.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = styleText;
    shadow.append(style);

    const panel = document.createElement('section');
    panel.className = 'panel';
    panel.setAttribute('aria-label', 'Streamdash para YouTube Live');
    panel.innerHTML = `
      <header class="header">
        <div class="brand"><strong>Streamdash</strong><span class="live">EN VIVO</span></div>
        <button class="collapse" type="button" data-action="collapse" aria-expanded="true" aria-label="Replegar panel">−</button>
      </header>
      <div class="body" data-body>
        <h2 class="title" data-title></h2>
        <p class="channel" data-channel></p>
        <p class="source">Datos visibles de YouTube · solo lectura</p>
        <div class="toolbar">
          <button class="copy" type="button" data-action="copy">Copiar enlace</button>
          <span class="count" data-count></span>
        </div>
        <div class="filters" aria-label="Filtrar mensajes">
          <button class="filter" type="button" data-filter="all" aria-pressed="true">Mensajes</button>
          <button class="filter" type="button" data-filter="paid" aria-pressed="false">Aportes</button>
        </div>
        <ol class="messages" data-messages aria-live="polite"></ol>
        <p class="empty" data-empty></p>
        <p class="feedback" data-feedback aria-live="polite"></p>
        <p class="note">Solo se muestran mensajes que YouTube expone en esta página. El chat nativo conserva el envío y la moderación.</p>
      </div>
    `;
    shadow.append(panel);
    document.documentElement.append(host);

    shadow.querySelector('[data-action="collapse"]').addEventListener('click', () => {
      collapsed = !collapsed;
      shadow.querySelector('[data-body]').hidden = collapsed;
      const button = shadow.querySelector('[data-action="collapse"]');
      button.textContent = collapsed ? '+' : '−';
      button.setAttribute('aria-expanded', String(!collapsed));
      button.setAttribute('aria-label', collapsed ? 'Expandir panel' : 'Replegar panel');
    });

    shadow.querySelector('[data-filter="all"]').addEventListener('click', () => {
      paidOnly = false;
      renderMessages();
    });
    shadow.querySelector('[data-filter="paid"]').addEventListener('click', () => {
      paidOnly = true;
      renderMessages();
    });
    shadow.querySelector('[data-action="copy"]').addEventListener('click', async () => {
      const feedback = shadow.querySelector('[data-feedback]');
      try {
        await navigator.clipboard.writeText(window.location.href);
        feedback.textContent = 'Enlace del directo copiado.';
      } catch {
        feedback.textContent = 'No se pudo copiar. Copia la URL desde el navegador.';
      }
    });
  }

  function renderMessages() {
    if (!shadow) return;

    const list = shadow.querySelector('[data-messages]');
    const visibleMessages = paidOnly
      ? messages.filter((message) => message.paid)
      : messages;
    const signature = JSON.stringify([paidOnly, visibleMessages]);
    if (signature === lastMessageSignature) return;
    lastMessageSignature = signature;

    const stickToBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 24;
    const items = visibleMessages.map((message) => {
      const item = document.createElement('li');
      item.className = message.paid ? 'message paid' : 'message';

      const heading = document.createElement('div');
      heading.className = 'message-head';
      const author = document.createElement('span');
      author.className = 'author';
      author.textContent = message.author;
      heading.append(author);

      if (message.amount) {
        const amount = document.createElement('span');
        amount.className = 'amount';
        amount.textContent = message.amount;
        heading.append(amount);
      }

      const text = document.createElement('p');
      text.className = 'message-text';
      text.textContent = message.text;
      item.append(heading, text);
      return item;
    });
    list.replaceChildren(...items);

    const empty = shadow.querySelector('[data-empty]');
    empty.hidden = visibleMessages.length > 0;
    if (visibleMessages.length) {
      empty.textContent = '';
    } else if (paidOnly && messages.length) {
      empty.textContent = 'No hay aportes visibles en los mensajes actuales.';
    } else if (document.querySelector('ytd-live-chat-frame, ytd-live-chat-renderer')) {
      empty.textContent = 'El chat está abierto, pero YouTube no expone aquí sus mensajes.';
    } else {
      empty.textContent = 'No hay mensajes accesibles en esta vista. Usa el chat nativo de YouTube.';
    }

    shadow.querySelector('[data-count]').textContent =
      `${visibleMessages.length} mensaje${visibleMessages.length === 1 ? '' : 's'} visible${visibleMessages.length === 1 ? '' : 's'}`;
    shadow.querySelector('[data-filter="all"]').setAttribute('aria-pressed', String(!paidOnly));
    shadow.querySelector('[data-filter="paid"]').setAttribute('aria-pressed', String(paidOnly));
    if (stickToBottom) list.scrollTop = list.scrollHeight;
  }

  function updatePanel() {
    scanTimer = 0;
    if (!pageContext.isLiveWatchContext(window.location.href, document)) {
      host?.remove();
      host = null;
      shadow = null;
      activeVideoId = '';
      messages = [];
      messageIds = new WeakMap();
      nextMessageId = 0;
      lastMessageSignature = '';
      return;
    }

    const videoId = pageContext.getVideoId(window.location.href);
    if (videoId !== activeVideoId) {
      activeVideoId = videoId;
      messages = [];
      messageIds = new WeakMap();
      nextMessageId = 0;
      lastMessageSignature = '';
    }

    if (!host?.isConnected) createHost();
    const metadata = readMetadata();
    shadow.querySelector('[data-title]').textContent = metadata.title;
    shadow.querySelector('[data-channel]').textContent = metadata.channel;
    readVisibleMessages();
    renderMessages();
  }

  function scheduleUpdate() {
    if (scanTimer) window.clearTimeout(scanTimer);
    scanTimer = window.setTimeout(updatePanel, 250);
  }

  const observer = new MutationObserver(scheduleUpdate);
  observer.observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  window.addEventListener('yt-navigate-finish', scheduleUpdate);
  window.addEventListener('yt-page-data-updated', scheduleUpdate);
  window.addEventListener('popstate', scheduleUpdate);
  scheduleUpdate();
})();
