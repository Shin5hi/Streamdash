import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Eye,
  ThumbsUp,
  MessageSquare,
  TrendingUp,
  Award,
  Users,
  Clock,
  Sparkles,
} from 'lucide-react';
import { YTStreamMetrics } from '../types';
import { youTubeService } from '../services/youtubeService';

interface YouTubeAnalyticsProps {
  onBack: () => void;
}

export const YouTubeAnalytics: React.FC<YouTubeAnalyticsProps> = ({ onBack }) => {
  const [metrics, setMetrics] = useState<YTStreamMetrics | null>(null);
  const [historyData, setHistoryData] = useState<number[]>([
    2800, 2920, 3100, 3050, 3240, 3310, 3290, 3350, 3420,
  ]);

  useEffect(() => {
    const unsub = youTubeService.subscribeMetrics((m) => {
      setMetrics(m);
      setHistoryData((prev) => [...prev.slice(-15), m.concurrentViewers]);
    });
    return () => unsub();
  }, []);

  if (!metrics) return null;

  const minVal = Math.min(...historyData) * 0.95;
  const maxVal = Math.max(...historyData) * 1.05;
  const range = maxVal - minVal || 1;
  const points = historyData.map((val, idx) => {
    const x = (idx / (historyData.length - 1)) * 300;
    const y = 80 - ((val - minVal) / range) * 70;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `0,80 ${points} 300,80`;

  const engagementRate = Math.min(
    100,
    parseFloat((((metrics.totalLikes + metrics.totalComments) / Math.max(1, metrics.concurrentViewers)) * 100).toFixed(1))
  );

  const avgSuperChat = metrics.superChatCount > 0
    ? (metrics.superChatRevenue / metrics.superChatCount).toFixed(2)
    : '0.00';

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 px-4 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>Analíticas del Directo de YouTube</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FF3B30]/20 text-[#FF453A] border border-[#FF3B30]/30">
                EN VIVO
              </span>
            </h1>
            <p className="text-xs text-[#8B949E] truncate max-w-md">{metrics.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#8B949E] bg-[#161B22] px-3 py-1.5 rounded-xl border border-white/10">
          <Clock className="w-3.5 h-3.5 text-[#FF3B30]" />
          <span>{metrics.streamDuration}</span>
        </div>
      </div>

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10">
          <div className="flex items-center justify-between text-xs text-[#8B949E]">
            <span>Pico de Viewers</span>
            <Eye className="w-4 h-4 text-[#0A84FF]" />
          </div>
          <p className="text-2xl font-black text-white mt-2">{metrics.concurrentViewers.toLocaleString()}</p>
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#30D158] mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>+4.2% vs. último stream</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10">
          <div className="flex items-center justify-between text-xs text-[#8B949E]">
            <span>Likes Acumulados</span>
            <ThumbsUp className="w-4 h-4 text-[#FF3B30]" />
          </div>
          <p className="text-2xl font-black text-white mt-2">{metrics.totalLikes.toLocaleString()}</p>
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#30D158] mt-1">
            <TrendingUp className="w-3 h-3" />
            <span>+2.1% en directo</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10">
          <div className="flex items-center justify-between text-xs text-[#8B949E]">
            <span>Mensajes de Chat</span>
            <MessageSquare className="w-4 h-4 text-[#FFD60A]" />
          </div>
          <p className="text-2xl font-black text-white mt-2">{metrics.totalComments} <span className="text-xs font-semibold text-[#8B949E]">/min</span></p>
          <p className="text-[11px] text-[#8B949E] mt-1">Frecuencia alta</p>
        </div>

        <div className="p-4 rounded-xl bg-[#161B22] border border-white/10">
          <div className="flex items-center justify-between text-xs text-[#8B949E]">
            <span>Nuevos Suscriptores</span>
            <Users className="w-4 h-4 text-[#30D158]" />
          </div>
          <p className="text-2xl font-black text-[#30D158] mt-2">+{metrics.newSubscribers}</p>
          <p className="text-[11px] text-[#8B949E] mt-1">Canal en crecimiento</p>
        </div>
      </div>

      {/* Sparkline Audience Chart */}
      <div className="p-5 rounded-2xl bg-[#161B22] border border-white/10 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Audiencia Concurrente en Tiempo Real</span>
              <span className="w-2 h-2 rounded-full bg-[#0A84FF] animate-pulse" />
            </h3>
            <p className="text-xs text-[#8B949E]">Fluctuación de espectadores en los últimos minutos</p>
          </div>
          <span className="text-xs font-mono font-bold text-[#0A84FF] bg-[#0A84FF]/10 px-2.5 py-1 rounded-lg border border-[#0A84FF]/20">
            {metrics.concurrentViewers} actuales
          </span>
        </div>

        <div className="w-full h-32 relative">
          <svg viewBox="0 0 300 80" className="w-full h-full overflow-visible" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ytGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A84FF" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0A84FF" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="20" x2="300" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
            <line x1="0" y1="50" x2="300" y2="50" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
            <polygon points={areaPoints} fill="url(#ytGradient)" />
            <polyline
              fill="none"
              stroke="#0A84FF"
              strokeWidth="2.5"
              points={points}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#8B949E] mt-2 font-mono">
          <span>Inicio del directo</span>
          <span>Actual</span>
        </div>
      </div>

      {/* SuperChat Statistics & Engagement Rate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#161B22] border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFD60A]" />
              <span>Ingresos por Super Chat</span>
            </h3>
            <span className="text-xs font-bold text-[#30D158] bg-[#30D158]/15 px-2 py-0.5 rounded-md">
              €{metrics.superChatRevenue.toFixed(2)}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-[#21262D]">
              <span className="text-[#8B949E]">Donaciones totales</span>
              <span className="font-bold text-white">{metrics.superChatCount} recibidas</span>
            </div>
            <div className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-[#21262D]">
              <span className="text-[#8B949E]">Promedio por donación</span>
              <span className="font-bold text-white">€{avgSuperChat}</span>
            </div>
            <div className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-[#21262D]">
              <span className="text-[#8B949E]">Monetización estimada</span>
              <span className="font-bold text-[#30D158]">Activa y verificada</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#161B22] border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#FF3B30]" />
                <span>Tasa de Interacción</span>
              </h3>
              <span className="text-sm font-black text-[#FF3B30]">{engagementRate}%</span>
            </div>
            <p className="text-xs text-[#8B949E] mb-4">
              Ratio de espectadores que interactúan con likes y comentarios
            </p>

            <div className="w-full h-3 bg-[#21262D] rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#FF3B30] to-[#FFD60A] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(10, engagementRate))}%` }}
              />
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-[#21262D]/60 border border-white/5 text-xs text-[#8B949E]">
            💡 <strong className="text-white">Consejo Pro:</strong> Lanza una pregunta en directo o haz un sorteo en chat para elevar la tasa sobre el 35%.
          </div>
        </div>
      </div>
    </div>
  );
};
