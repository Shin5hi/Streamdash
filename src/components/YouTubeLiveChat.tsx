import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Send,
  Sparkles,
  Pause,
  Play,
  Shield,
  Star,
  X,
  PanelRightClose,
} from 'lucide-react';
import { YTLiveChatMessage } from '../types';
import { youTubeService } from '../services/youtubeService';

interface YouTubeLiveChatProps {
  onBack?: () => void;
  onClose?: () => void;
  variant?: 'fullscreen' | 'sidebar';
}

interface FloatingEmoji {
  id: number;
  emoji: string;
  left: number;
}

export const YouTubeLiveChat: React.FC<YouTubeLiveChatProps> = ({
  onBack,
  onClose,
  variant = 'fullscreen',
}) => {
  const [messages, setMessages] = useState<YTLiveChatMessage[]>([
    {
      id: 'init_1',
      authorName: 'Alex_Gamer99',
      authorAvatarUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=100',
      message: '¡Qué gran directo hoy! Saludos crack 🔥',
      publishedAt: '21:30',
      isSponsor: true,
    },
    {
      id: 'init_2',
      authorName: 'ModeradorPro',
      authorAvatarUrl: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=100',
      message: 'Bienvenidos a todos al stream. Recuerden mantener el respeto en el chat.',
      publishedAt: '21:31',
      isModerator: true,
    },
    {
      id: 'init_3',
      authorName: 'Carlos_V',
      authorAvatarUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=100',
      message: '¡Vamos a por esa victoria épica! 🚀',
      publishedAt: '21:32',
      isSuperChat: true,
      superChatAmount: '€10.00',
      superChatTierColor: '#FFD600',
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [pinnedSuperChat, setPinnedSuperChat] = useState<YTLiveChatMessage | null>({
    id: 'sc_pinned',
    authorName: 'Carlos_V',
    authorAvatarUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=100',
    message: '¡Vamos a por esa victoria épica! 🚀',
    publishedAt: '21:32',
    isSuperChat: true,
    superChatAmount: '€10.00',
    superChatTierColor: '#FFD600',
  });
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([]);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = youTubeService.subscribeChat((msg) => {
      setMessages((prev) => [...prev.slice(-80), msg]);

      if (msg.isSuperChat) {
        setPinnedSuperChat(msg);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (autoScroll && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, autoScroll]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = youTubeService.sendUserMessage(inputMessage.trim());
    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
  };

  const handleEmojiClick = (emoji: string) => {
    const id = Date.now() + Math.random();
    const left = Math.floor(20 + Math.random() * 60);
    setFloatingEmojis((prev) => [...prev, { id, emoji, left }]);

    setTimeout(() => {
      setFloatingEmojis((prev) => prev.filter((item) => item.id !== id));
    }, 2000);
  };

  const quickEmojis = ['🔥', '❤️', '😂', '👏', '🎉', '💯', '😍', '🚀', '👀', '💪'];

  const isSidebar = variant === 'sidebar';

  return (
    <div
      className={
        isSidebar
          ? 'w-full h-full flex flex-col bg-[#0D1117] relative overflow-hidden'
          : 'max-w-4xl mx-auto h-[calc(100vh-60px)] flex flex-col bg-[#0D1117] relative overflow-hidden'
      }
    >
      {/* Floating Emojis Canvas */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {floatingEmojis.map((fe) => (
          <div
            key={fe.id}
            style={{ left: `${fe.left}%` }}
            className="absolute bottom-20 text-3xl animate-bounce pointer-events-none select-none transition-all"
          >
            {fe.emoji}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="px-4 py-3 bg-[#161B22] border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {!isSidebar && onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="truncate">{isSidebar ? 'Chat del Directo' : 'Chat de YouTube'}</span>
              <span className="w-2 h-2 rounded-full bg-[#FF3B30] animate-pulse shrink-0" />
            </h2>
            <p className="text-[11px] text-[#8B949E] truncate">Mensajes en tiempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
              autoScroll
                ? 'bg-[#30D158]/15 border-[#30D158]/30 text-[#30D158]'
                : 'bg-[#21262D] border-white/10 text-[#8B949E]'
            }`}
          >
            {autoScroll ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
            <span>{autoScroll ? 'En Vivo' : 'Pausado'}</span>
          </button>

          {isSidebar && onClose && (
            <button
              onClick={onClose}
              title="Ocultar chat"
              className="p-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] text-[#8B949E] hover:text-white transition-colors"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Pinned Super Chat */}
      {pinnedSuperChat && (
        <div className="p-3 bg-[#161B22]/90 border-b border-[#FFD600]/30 backdrop-blur-md shrink-0 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-black shrink-0 text-xs shadow"
              style={{ backgroundColor: pinnedSuperChat.superChatTierColor || '#FFD600' }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-white truncate">{pinnedSuperChat.authorName}</span>
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-extrabold text-black"
                  style={{ backgroundColor: pinnedSuperChat.superChatTierColor || '#FFD600' }}
                >
                  {pinnedSuperChat.superChatAmount}
                </span>
              </div>
              <p className="text-xs text-[#E6EDF3] truncate mt-0.5">{pinnedSuperChat.message}</p>
            </div>
          </div>

          <button
            onClick={() => setPinnedSuperChat(null)}
            className="p-1 text-[#8B949E] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages Stream List */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth"
      >
        {messages.map((msg) => {
          if (msg.isSuperChat) {
            return (
              <div
                key={msg.id}
                className="p-3 rounded-xl border border-white/10 shadow-md text-xs relative overflow-hidden"
                style={{
                  backgroundColor: '#161B22',
                  borderLeft: `4px solid ${msg.superChatTierColor || '#FFD600'}`,
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <img
                      src={msg.authorAvatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
                      alt=""
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="font-bold text-white">{msg.authorName}</span>
                    <span className="text-[10px] text-[#8B949E]">{msg.publishedAt}</span>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded text-xs font-black text-black"
                    style={{ backgroundColor: msg.superChatTierColor || '#FFD600' }}
                  >
                    {msg.superChatAmount}
                  </span>
                </div>
                <p className="text-[#E6EDF3] font-medium leading-relaxed mt-1 pl-8">
                  {msg.message}
                </p>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 text-xs p-2 rounded-xl transition-colors ${
                msg.isOwner ? 'bg-[#FF3B30]/10 border border-[#FF3B30]/20' : 'hover:bg-[#161B22]'
              }`}
            >
              <img
                src={msg.authorAvatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
                alt=""
                className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`font-bold ${msg.isOwner ? 'text-[#FF453A]' : 'text-[#8B949E]'}`}>
                    {msg.authorName}
                  </span>

                  {msg.isOwner && (
                    <span className="px-1.5 py-0.2 bg-[#FF3B30] text-white text-[9px] font-extrabold rounded">
                      STREAMER
                    </span>
                  )}

                  {msg.isModerator && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.2 bg-[#0A84FF]/20 text-[#0A84FF] text-[9px] font-bold rounded border border-[#0A84FF]/30">
                      <Shield className="w-2.5 h-2.5" />
                      MOD
                    </span>
                  )}

                  {msg.isSponsor && (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.2 bg-[#30D158]/20 text-[#30D158] text-[9px] font-bold rounded border border-[#30D158]/30">
                      <Star className="w-2.5 h-2.5" />
                      MIEMBRO
                    </span>
                  )}

                  <span className="text-[10px] text-[#484F58]">{msg.publishedAt}</span>
                </div>

                <p className="text-[#E6EDF3] leading-relaxed mt-0.5 break-words">
                  {msg.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Reaction Bar */}
      <div className="px-4 py-2 bg-[#161B22]/80 border-t border-white/10 flex items-center gap-2 overflow-x-auto shrink-0">
        <span className="text-[11px] font-bold text-[#8B949E] uppercase shrink-0">Reaccionar:</span>
        {quickEmojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => handleEmojiClick(emoji)}
            className="w-8 h-8 rounded-full bg-[#21262D] hover:bg-[#30363D] hover:scale-125 active:scale-95 transition-all text-base flex items-center justify-center shrink-0 cursor-pointer"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Chat Reply Input */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-[#161B22] border-t border-white/10 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Enviar mensaje como creador..."
          className="flex-1 px-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#FF3B30] transition-colors"
        />
        <button
          type="submit"
          disabled={!inputMessage.trim()}
          className="p-2.5 rounded-xl bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white disabled:opacity-40 transition-opacity"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
