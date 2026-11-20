import React, { useState, useEffect } from 'react';
import {
  Eye,
  ThumbsUp,
  MessageSquare,
  DollarSign,
  Play,
  Square,
  MessageCircle,
  BarChart3,
  Link2,
  Sparkles,
  Bot,
  Smartphone,
  Share2,
  TrendingUp,
  PanelRightOpen,
} from 'lucide-react';
import { YTStreamMetrics, YTLiveChatMessage } from '../types';
import { youTubeService } from '../services/youtubeService';
import { botService } from '../services/botService';
import { Alerts } from './Alerts';
import { YouTubeLiveChat } from './YouTubeLiveChat';

interface YouTubeDashboardProps {
  onOpenChat: () => void;
  onOpenAnalytics: () => void;
  onOpenConnect: () => void;
  onStartStreamModal: () => void;
}

export const YouTubeDashboard: React.FC<YouTubeDashboardProps> = ({
  onOpenChat,
  onOpenAnalytics,
  onOpenConnect,
  onStartStreamModal,
}) => {
  const [metrics, setMetrics] = useState<YTStreamMetrics | null>(null);
  const [recentSuperChats, setRecentSuperChats] = useState<YTLiveChatMessage[]>([]);
  const [botActive, setBotActive] = useState<boolean>(botService.getSettings().botEnabled);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sidebarChatOpen, setSidebarChatOpen] = useState<boolean>(true);

  useEffect(() => {
    const unsubMetrics = youTubeService.subscribeMetrics((m) => setMetrics(m));
    const unsubChat = youTubeService.subscribeChat((msg) => {
      if (msg.isSuperChat) {
        setRecentSuperChats((prev) => [msg, ...prev.slice(0, 4)]);
      }
    });

    return () => {
      unsubMetrics();
      unsubChat();
    };
  }, []);

  const toggleBot = () => {
    const updated = botService.updateSettings({ botEnabled: !botActive });
    setBotActive(updated.botEnabled);
    showToast(updated.botEnabled ? '🤖 StreamBot activado en YouTube' : '🤖 StreamBot pausado');
  };

  const handleStopStream = () => {
    youTubeService.stopBroadcast();
    showToast('Directo finalizado');
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Enlace copiado al portapapeles');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  if (!metrics) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-[#FF3B30] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleChatQuickAction = () => {
    if (window.innerWidth >= 1024) {
      setSidebarChatOpen((prev) => !prev);
    } else {
      onOpenChat();
    }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto flex flex-col lg:flex-row items-start">
      {/* Main Left Column */}
      <div className="flex-1 min-w-0 w-full space-y-5 pb-24 px-4 sm:px-6 pt-4">
        {/* Floating Notification Toast */}
        {toastMessage && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-[#21262D] border border-white/10 text-white text-xs font-semibold rounded-xl shadow-lg">
            {toastMessage}
          </div>
        )}

        {/* Reopen Right Chat Button when collapsed on desktop */}
        {!sidebarChatOpen && (
          <div className="hidden lg:flex justify-end">
            <button
              onClick={() => setSidebarChatOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-xs font-bold text-[#E6EDF3] transition-colors shadow"
            >
              <PanelRightOpen className="w-4 h-4 text-[#FF3B30]" />
              <span>Mostrar Chat</span>
            </button>
          </div>
        )}

      {/* Stream Video Preview & Header */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl overflow-hidden shadow-lg relative group">
        <div className="relative aspect-video sm:aspect-[21/9] w-full bg-[#0D1117] overflow-hidden">
          <img
            src={metrics.thumbnailUrl}
            alt={metrics.title}
            className="w-full h-full object-cover opacity-85 group-hover:scale-102 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161B22] via-[#161B22]/40 to-transparent" />

          {/* Badges on preview */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            {metrics.isLive ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FF3B30] text-white text-xs font-extrabold tracking-wider shadow">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-md bg-[#21262D] text-[#8B949E] text-xs font-bold">
                OFFLINE
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md text-[#E6EDF3] text-xs font-mono font-bold">
              {metrics.streamDuration}
            </span>
            {metrics.format === 'short' && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#6E40C9] text-white text-xs font-bold">
                <Smartphone className="w-3 h-3" />
                Short 9:16
              </span>
            )}
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              onClick={handleShare}
              title="Compartir stream"
              className="p-2 rounded-xl bg-black/50 hover:bg-black/70 text-white backdrop-blur-md transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Title & Channel overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={metrics.channelAvatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
                alt="Channel"
                className="w-11 h-11 rounded-xl object-cover border-2 border-[#FF3B30] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-white text-sm sm:text-base font-bold truncate leading-snug">
                  {metrics.title}
                </p>
                <p className="text-xs text-[#8B949E] flex items-center gap-1.5 font-medium mt-0.5">
                  <span>{metrics.channelName}</span>
                  <span className="inline-block w-1 h-1 rounded-full bg-[#8B949E]" />
                  <span className="text-[#30D158] font-semibold">Calidad 1080p60</span>
                </p>
              </div>
            </div>

            {/* Broadcast action button */}
            <div className="shrink-0">
              {metrics.isLive ? (
                <button
                  onClick={handleStopStream}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF453A]/20 hover:bg-[#FF453A]/30 border border-[#FF453A]/40 text-[#FF453A] text-xs font-bold transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Terminar</span>
                </button>
              ) : (
                <button
                  onClick={onStartStreamModal}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF3B30] hover:bg-[#FF3B30]/90 text-white text-xs font-bold transition-colors shadow"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Emitir</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={handleChatQuickAction}
          className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-[#E6EDF3] text-xs font-bold transition-all shadow-sm group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#FF3B30]/15 flex items-center justify-center text-[#FF3B30] group-hover:scale-110 transition-transform">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div className="text-left hidden sm:block">
            <p className="leading-tight">Live Chat</p>
            <p className="text-[10px] text-[#8B949E] font-normal">
              <span className="hidden lg:inline">{sidebarChatOpen ? 'Ocultar panel' : 'Mostrar panel'}</span>
              <span className="lg:hidden">Ver mensajes</span>
            </p>
          </div>
          <span className="sm:hidden">Chat</span>
        </button>

        <button
          onClick={onOpenAnalytics}
          className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-[#E6EDF3] text-xs font-bold transition-all shadow-sm group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0A84FF]/15 flex items-center justify-center text-[#0A84FF] group-hover:scale-110 transition-transform">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="text-left hidden sm:block">
            <p className="leading-tight">Analíticas</p>
            <p className="text-[10px] text-[#8B949E] font-normal">Métricas en vivo</p>
          </div>
          <span className="sm:hidden">Métricas</span>
        </button>

        <button
          onClick={onOpenConnect}
          className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-[#E6EDF3] text-xs font-bold transition-all shadow-sm group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#30D158]/15 flex items-center justify-center text-[#30D158] group-hover:scale-110 transition-transform">
            <Link2 className="w-4 h-4" />
          </div>
          <div className="text-left hidden sm:block">
            <p className="leading-tight">Canal</p>
            <p className="text-[10px] text-[#8B949E] font-normal">Conectar / Stream</p>
          </div>
          <span className="sm:hidden">Canal</span>
        </button>
      </div>

      {/* Real-time Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Viewers */}
        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8B949E]">Viewers en vivo</span>
            <div className="p-1.5 rounded-lg bg-[#0A84FF]/15 text-[#0A84FF]">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-white tracking-tight">
              {metrics.concurrentViewers.toLocaleString()}
            </p>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#30D158] mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+4.2% tendencia</span>
            </div>
          </div>
        </div>

        {/* Likes */}
        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8B949E]">Likes totales</span>
            <div className="p-1.5 rounded-lg bg-[#FF3B30]/15 text-[#FF3B30]">
              <ThumbsUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-white tracking-tight">
              {metrics.totalLikes.toLocaleString()}
            </p>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#30D158] mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+2.1% en directo</span>
            </div>
          </div>
        </div>

        {/* Messages per minute */}
        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8B949E]">Ritmo de Chat</span>
            <div className="p-1.5 rounded-lg bg-[#FFD60A]/15 text-[#FFD60A]">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-white tracking-tight">
              {metrics.totalComments} <span className="text-xs font-semibold text-[#8B949E]">msg/min</span>
            </p>
            <p className="text-[11px] font-medium text-[#8B949E] mt-1">Actividad alta 🔥</p>
          </div>
        </div>

        {/* SuperChat Total */}
        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8B949E]">Super Chats</span>
            <div className="p-1.5 rounded-lg bg-[#30D158]/15 text-[#30D158]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-[#30D158] tracking-tight">
              €{metrics.superChatRevenue.toFixed(2)}
            </p>
            <p className="text-[11px] font-medium text-[#8B949E] mt-1">
              {metrics.superChatCount} donaciones
            </p>
          </div>
        </div>
      </div>

      {/* Stream Bot Quick Widget & Super Chat Ticker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bot Quick Control */}
        <div className="p-4 rounded-2xl bg-[#161B22] border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              botActive ? 'bg-[#30D158]/20 text-[#30D158]' : 'bg-[#21262D] text-[#8B949E]'
            }`}>
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <span>StreamBot YouTube</span>
                <span className={`inline-block w-2 h-2 rounded-full ${botActive ? 'bg-[#30D158]' : 'bg-[#8B949E]'}`} />
              </p>
              <p className="text-xs text-[#8B949E]">
                {botActive ? 'Moderación activa · 5 comandos listos' : 'En pausa · Pulsa para reanudar'}
              </p>
            </div>
          </div>

          <button
            onClick={toggleBot}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              botActive
                ? 'bg-[#30D158]/20 text-[#30D158] border border-[#30D158]/40 hover:bg-[#30D158]/30'
                : 'bg-[#21262D] text-[#8B949E] border border-white/10 hover:text-white'
            }`}
          >
            {botActive ? 'Activo' : 'Pausado'}
          </button>
        </div>

        {/* SuperChat Live Ticker */}
        <div className="p-4 rounded-2xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#E6EDF3] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFD60A]" />
              Super Chats Recientes
            </span>
            <span className="text-[11px] text-[#8B949E] font-medium">
              Total: €{metrics.superChatRevenue.toFixed(2)}
            </span>
          </div>

          {recentSuperChats.length === 0 ? (
            <div className="py-2 text-center text-xs text-[#8B949E]">
              Esperando nuevos Super Chats en directo...
            </div>
          ) : (
            <div className="space-y-1.5">
              {recentSuperChats.slice(0, 2).map((sc) => (
                <div
                  key={sc.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#21262D]/70 border border-white/5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-white truncate max-w-[120px]">{sc.authorName}</span>
                    <span className="text-[#8B949E] truncate text-[11px]">{sc.message}</span>
                  </div>
                  <span className="font-extrabold text-[#30D158] shrink-0 ml-2">
                    {sc.superChatAmount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

        {/* Real-time Stream Event Alerts */}
        <Alerts />
      </div>

      {/* Right Docked Live Chat Sidebar (Desktop, Twitch-style) */}
      {sidebarChatOpen && (
        <aside className="hidden lg:flex flex-col w-[350px] xl:w-[390px] shrink-0 sticky top-[57px] h-[calc(100vh-123px)] border-l border-white/10 bg-[#0D1117]">
          <YouTubeLiveChat
            variant="sidebar"
            onClose={() => setSidebarChatOpen(false)}
          />
        </aside>
      )}
    </div>
  );
};
