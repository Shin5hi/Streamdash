import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  BellOff,
  UserPlus,
  DollarSign,
  Star,
  Flame,
  CheckCheck,
  Trash2,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { StreamAlert, StreamAlertType } from '../types';
import { youTubeService } from '../services/youtubeService';

type AlertFilter = 'all' | 'subscriber' | 'superchat' | 'member';

export const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<StreamAlert[]>([]);
  const [filter, setFilter] = useState<AlertFilter>('all');
  const [alertsPaused, setAlertsPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [spotlightAlert, setSpotlightAlert] = useState<StreamAlert | null>(null);

  const lastSeenIdRef = useRef<string | null>(null);
  const spotlightTimerRef = useRef<number | null>(null);
  const alertsPausedRef = useRef(alertsPaused);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    alertsPausedRef.current = alertsPaused;
  }, [alertsPaused]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const playChime = (type: StreamAlertType) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const baseFreq = type === 'superchat' ? 660 : type === 'member' ? 587.33 : 523.25;
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, ctx.currentTime + 0.14);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Ignore audio errors if autoplay policy blocks WebAudio
    }
  };

  useEffect(() => {
    const unsub = youTubeService.subscribeAlerts((incoming) => {
      if (alertsPausedRef.current) return;

      setAlerts(incoming);

      if (incoming.length > 0) {
        const newest = incoming[0];
        if (lastSeenIdRef.current && newest.id !== lastSeenIdRef.current && !newest.isRead) {
          setSpotlightAlert(newest);
          if (soundEnabledRef.current) {
            playChime(newest.type);
          }

          if (spotlightTimerRef.current) {
            window.clearTimeout(spotlightTimerRef.current);
          }
          spotlightTimerRef.current = window.setTimeout(() => {
            setSpotlightAlert(null);
          }, 5000);
        }
        lastSeenIdRef.current = newest.id;
      }
    });

    return () => {
      unsub();
      if (spotlightTimerRef.current) {
        window.clearTimeout(spotlightTimerRef.current);
      }
    };
  }, []);

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  const filteredAlerts = alerts.filter((a) => {
    if (filter === 'all') return true;
    return a.type === filter;
  });

  const getAlertMeta = (type: StreamAlertType) => {
    switch (type) {
      case 'superchat':
        return {
          label: 'Super Chat',
          icon: DollarSign,
          badgeBg: 'bg-[#FFD60A]/15 text-[#FFD60A] border-[#FFD60A]/30',
          iconBg: 'bg-[#FFD60A]/20 text-[#FFD60A]',
          borderAccent: 'border-l-[#FFD60A]',
        };
      case 'subscriber':
        return {
          label: 'Nuevo Suscriptor',
          icon: UserPlus,
          badgeBg: 'bg-[#30D158]/15 text-[#30D158] border-[#30D158]/30',
          iconBg: 'bg-[#30D158]/20 text-[#30D158]',
          borderAccent: 'border-l-[#30D158]',
        };
      case 'member':
        return {
          label: 'Miembro',
          icon: Star,
          badgeBg: 'bg-[#0A84FF]/15 text-[#0A84FF] border-[#0A84FF]/30',
          iconBg: 'bg-[#0A84FF]/20 text-[#0A84FF]',
          borderAccent: 'border-l-[#0A84FF]',
        };
      case 'milestone':
      default:
        return {
          label: 'Hito en Directo',
          icon: Flame,
          badgeBg: 'bg-[#FF3B30]/15 text-[#FF453A] border-[#FF3B30]/30',
          iconBg: 'bg-[#FF3B30]/20 text-[#FF453A]',
          borderAccent: 'border-l-[#FF3B30]',
        };
    }
  };

  return (
    <section className="bg-[#161B22] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center relative ${
            alertsPaused ? 'bg-[#21262D] text-[#8B949E]' : 'bg-[#FF3B30]/15 text-[#FF3B30]'
          }`}>
            {alertsPaused ? <BellOff className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            {!alertsPaused && unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[18px] text-center rounded-full bg-[#FF3B30] text-white text-[10px] font-extrabold shadow">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Alertas del Directo</span>
              {!alertsPaused && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#30D158]/15 text-[#30D158] text-[10px] font-bold border border-[#30D158]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#30D158] animate-pulse" />
                  EN VIVO
                </span>
              )}
            </h2>
            <p className="text-xs text-[#8B949E]">
              Suscriptores, Super Chats y membresías en tiempo real
            </p>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => youTubeService.triggerTestAlert('subscriber')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] border border-white/10 text-[11px] font-bold text-[#30D158] transition-colors"
            title="Simular alerta de nuevo suscriptor"
          >
            <Zap className="w-3 h-3" />
            <span>+ Sub</span>
          </button>

          <button
            type="button"
            onClick={() => youTubeService.triggerTestAlert('superchat')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] border border-white/10 text-[11px] font-bold text-[#FFD60A] transition-colors"
            title="Simular alerta de Super Chat"
          >
            <Sparkles className="w-3 h-3" />
            <span>+ SuperChat</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`p-1.5 rounded-lg border transition-colors ${
              soundEnabled
                ? 'bg-[#0A84FF]/15 border-[#0A84FF]/30 text-[#0A84FF]'
                : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
            }`}
            title={soundEnabled ? 'Silenciar sonido de alertas' : 'Activar sonido de alertas'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setAlertsPaused((p) => !p)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors ${
              alertsPaused
                ? 'bg-[#FFD60A]/15 border-[#FFD60A]/30 text-[#FFD60A]'
                : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
            }`}
            title={alertsPaused ? 'Reanudar alertas' : 'Pausar alertas'}
          >
            {alertsPaused ? 'Pausado' : 'Pausar'}
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => youTubeService.markAllAlertsRead()}
              className="p-1.5 rounded-lg bg-[#21262D] hover:bg-[#30363D] border border-white/10 text-[#8B949E] hover:text-[#30D158] transition-colors"
              title="Marcar todas como leídas"
            >
              <CheckCheck className="w-4 h-4" />
            </button>
          )}

          {alerts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                youTubeService.clearAlerts();
                setSpotlightAlert(null);
              }}
              className="p-1.5 rounded-lg bg-[#21262D] hover:bg-[#FF453A]/15 border border-white/10 text-[#8B949E] hover:text-[#FF453A] transition-colors"
              title="Limpiar historial de alertas"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live Spotlight Banner (Latest Incoming Event) */}
      {spotlightAlert && (
        <div
          className={`p-3.5 rounded-xl bg-[#0D1117] border border-white/15 border-l-4 ${
            getAlertMeta(spotlightAlert.type).borderAccent
          } flex items-center justify-between gap-3 shadow-md animate-pulse`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={spotlightAlert.avatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
              alt={spotlightAlert.username}
              className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${getAlertMeta(spotlightAlert.type).badgeBg}`}>
                  {getAlertMeta(spotlightAlert.type).label.toUpperCase()}
                </span>
                <span className="text-xs font-extrabold text-white truncate">
                  {spotlightAlert.username}
                </span>
                {spotlightAlert.amount && (
                  <span
                    className="px-2 py-0.5 rounded text-[11px] font-black text-black"
                    style={{ backgroundColor: spotlightAlert.tierColor || '#FFD60A' }}
                  >
                    {spotlightAlert.amount}
                  </span>
                )}
              </div>
              {spotlightAlert.message && (
                <p className="text-xs text-[#E6EDF3] mt-0.5 truncate">{spotlightAlert.message}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSpotlightAlert(null)}
            className="p-1 text-[#8B949E] hover:text-white shrink-0"
            title="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'all', label: 'Todas', count: alerts.length },
            { id: 'subscriber', label: 'Suscriptores', count: alerts.filter((a) => a.type === 'subscriber').length },
            { id: 'superchat', label: 'Super Chats', count: alerts.filter((a) => a.type === 'superchat').length },
            { id: 'member', label: 'Miembros', count: alerts.filter((a) => a.type === 'member').length },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5 ${
              filter === tab.id
                ? 'bg-[#FF3B30] text-white'
                : 'bg-[#21262D] text-[#8B949E] hover:text-white'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] ${
              filter === tab.id ? 'bg-black/25 text-white' : 'bg-black/30 text-[#8B949E]'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Event Feed List */}
      {filteredAlerts.length === 0 ? (
        <div className="py-8 text-center rounded-xl bg-[#0D1117]/60 border border-white/5">
          <Bell className="w-8 h-8 text-[#8B949E] mx-auto mb-2 opacity-40" />
          <p className="text-xs font-semibold text-white">No hay alertas en esta vista</p>
          <p className="text-[11px] text-[#8B949E] mt-0.5">
            Los nuevos suscriptores y Super Chats aparecerán aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {filteredAlerts.map((alert) => {
            const meta = getAlertMeta(alert.type);
            const Icon = meta.icon;

            return (
              <div
                key={alert.id}
                className={`p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 border-l-4 ${meta.borderAccent} ${
                  alert.isRead
                    ? 'bg-[#21262D]/50 border-white/5'
                    : 'bg-[#21262D] border-white/15'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={alert.avatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
                      alt={alert.username}
                      className="w-9 h-9 rounded-full object-cover border border-white/10"
                    />
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center absolute -bottom-0.5 -right-0.5 border border-[#161B22] ${meta.iconBg}`}>
                      <Icon className="w-2.5 h-2.5" />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white truncate">{alert.username}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${meta.badgeBg}`}>
                        {meta.label}
                      </span>
                      {!alert.isRead && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B30]" title="No leída" />
                      )}
                    </div>
                    {alert.message && (
                      <p className="text-[11px] text-[#8B949E] truncate mt-0.5">{alert.message}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1">
                  {alert.amount && (
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-black text-black"
                      style={{ backgroundColor: alert.tierColor || '#FFD60A' }}
                    >
                      {alert.amount}
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-[#8B949E]">{alert.timestamp}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
