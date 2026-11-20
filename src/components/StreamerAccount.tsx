import React, { useState } from 'react';
import {
  User,
  Shield,
  Sliders,
  Bell,
  LogOut,
  Plus,
  Trash2,
  Tv,
  Save,
} from 'lucide-react';
import { UserSession } from '../types';

interface StreamerAccountProps {
  user: UserSession | null;
  onLogout: () => void;
}

export const StreamerAccount: React.FC<StreamerAccountProps> = ({ user, onLogout }) => {
  const [displayName, setDisplayName] = useState(user?.displayName || 'StreamerPro_ES');
  const [email] = useState(user?.email || 'streamer@example.com');
  const [bio, setBio] = useState('Streamer de contenido gaming y tecnología 🎮');
  const [isEditing, setIsEditing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [channels, setChannels] = useState([
    {
      id: 'UC1234567890',
      name: 'StreamerPro ES',
      subscribers: '12.4K',
      avatar: 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
      connected: true,
      primary: true,
      platform: 'YouTube',
    },
    {
      id: 'UC0987654321',
      name: 'Gaming Clips ES',
      subscribers: '3.1K',
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg',
      connected: false,
      primary: false,
      platform: 'YouTube',
    },
  ]);

  const [resolution, setResolution] = useState('1080p');
  const [fps, setFps] = useState('60');
  const [bitrate, setBitrate] = useState(6000);
  const [encoder, setEncoder] = useState('H.264');

  const [moderators, setModerators] = useState([
    {
      id: 'mod_1',
      name: 'ModeradorPro',
      role: 'Admin',
      canBan: true,
      canTimeout: true,
      canDeleteMessages: true,
    },
    {
      id: 'mod_2',
      name: 'ChatHelper_ES',
      role: 'Moderador',
      canBan: false,
      canTimeout: true,
      canDeleteMessages: true,
    },
  ]);
  const [newModName, setNewModName] = useState('');

  const [notifications, setNotifications] = useState({
    follower: true,
    superChat: true,
    subscriber: true,
    streamHealth: true,
    botAlert: true,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
    showToast('Información de cuenta actualizada');
  };

  const handleToggleChannel = (index: number) => {
    setChannels((prev) =>
      prev.map((ch, i) =>
        i === index ? { ...ch, connected: !ch.connected } : ch
      )
    );
    showToast(channels[index].connected ? 'Canal desconectado' : 'Canal conectado');
  };

  const handleSetPrimary = (index: number) => {
    setChannels((prev) =>
      prev.map((ch, i) => ({ ...ch, primary: i === index }))
    );
    showToast(`Canal principal: ${channels[index].name}`);
  };

  const handleAddModerator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModName.trim()) return;

    setModerators((prev) => [
      ...prev,
      {
        id: 'mod_' + Date.now(),
        name: newModName.trim(),
        role: 'Moderador',
        canBan: false,
        canTimeout: true,
        canDeleteMessages: true,
      },
    ]);
    setNewModName('');
    showToast('Moderador agregado');
  };

  const handleRemoveModerator = (id: string) => {
    setModerators((prev) => prev.filter((m) => m.id !== id));
    showToast('Moderador eliminado');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 px-4 pt-4">
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-[#21262D] border border-white/10 text-white text-xs font-semibold rounded-xl shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Header with Logout */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-[#30D158]" />
            <span>Perfil del Creador y Ajustes</span>
          </h1>
          <p className="text-xs text-[#8B949E]">
            Gestión de canales vinculados, codificador de streaming y moderadores
          </p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FF453A]/15 hover:bg-[#FF453A]/25 border border-[#FF453A]/30 text-[#FF453A] text-xs font-bold transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatarUrl || 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg'}
              alt="Avatar"
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#30D158]"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">{displayName}</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#30D158]/20 text-[#30D158] border border-[#30D158]/30">
                  PARTNER VERIFICADO
                </span>
              </div>
              <p className="text-xs text-[#8B949E]">{email}</p>
              <p className="text-xs text-[#E6EDF3] mt-1 italic">{bio}</p>
            </div>
          </div>

          <button
            onClick={() => {
              if (isEditing) handleSaveProfile();
              else setIsEditing(true);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-[#21262D] hover:bg-[#30363D] text-white text-xs font-bold transition-colors border border-white/10 flex items-center gap-1.5"
          >
            {isEditing ? <Save className="w-3.5 h-3.5" /> : null}
            <span>{isEditing ? 'Guardar' : 'Editar'}</span>
          </button>
        </div>

        {isEditing && (
          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-1">Nombre Público</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-1">Biografía</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Connected Channels Section */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Tv className="w-4 h-4 text-[#FF3B30]" />
          <span>Canales de Streaming Conectados</span>
        </h2>

        <div className="space-y-2.5">
          {channels.map((ch, idx) => (
            <div
              key={ch.id}
              className="p-3 rounded-xl bg-[#21262D]/70 border border-white/5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={ch.avatar}
                  alt={ch.name}
                  className="w-10 h-10 rounded-xl object-cover border border-white/10"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">{ch.name}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#FF3B30]/20 text-[#FF453A]">
                      {ch.platform}
                    </span>
                    {ch.primary && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#30D158]/20 text-[#30D158]">
                        Principal
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#8B949E]">{ch.subscribers} suscriptores</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!ch.primary && ch.connected && (
                  <button
                    onClick={() => handleSetPrimary(idx)}
                    className="px-2.5 py-1 rounded-lg text-[11px] text-[#8B949E] hover:text-white bg-[#161B22] border border-white/10"
                  >
                    Hacer Principal
                  </button>
                )}

                <button
                  onClick={() => handleToggleChannel(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    ch.connected
                      ? 'bg-[#30D158]/20 text-[#30D158] border border-[#30D158]/40'
                      : 'bg-[#21262D] text-[#8B949E] border border-white/10'
                  }`}
                >
                  {ch.connected ? 'Conectado' : 'Conectar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Streaming Quality Settings */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0A84FF]" />
            <span>Configuración de Emisión y Codificador</span>
          </h2>
          <button
            onClick={() => showToast('Preferencias de calidad guardadas')}
            className="px-3 py-1 bg-[#0A84FF] text-white text-xs font-bold rounded-lg hover:bg-[#0A84FF]/90"
          >
            Guardar Calidad
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#8B949E] mb-1">Resolución Base</label>
            <div className="grid grid-cols-4 gap-2">
              {['720p', '1080p', '1440p', '4K'].map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() => setResolution(res)}
                  className={`py-1.5 text-xs font-bold rounded-xl border transition-colors ${
                    resolution === res
                      ? 'bg-[#0A84FF] border-[#0A84FF] text-white'
                      : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#8B949E] mb-1">FPS</label>
            <div className="grid grid-cols-2 gap-2">
              {['30', '60'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFps(f)}
                  className={`py-1.5 text-xs font-bold rounded-xl border transition-colors ${
                    fps === f
                      ? 'bg-[#0A84FF] border-[#0A84FF] text-white'
                      : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
                  }`}
                >
                  {f} FPS
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-[#8B949E]">Bitrate de Video</label>
              <span className="text-xs font-mono font-bold text-white">{bitrate} Kbps</span>
            </div>
            <input
              type="range"
              min="2500"
              max="12000"
              step="500"
              value={bitrate}
              onChange={(e) => setBitrate(Number(e.target.value))}
              className="w-full accent-[#0A84FF] cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#8B949E] mb-1">Códec de Video</label>
            <select
              value={encoder}
              onChange={(e) => setEncoder(e.target.value)}
              className="w-full px-3 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white"
            >
              <option value="H.264">H.264 (NVENC / QuickSync) - Recomendado</option>
              <option value="H.265">H.265 / HEVC</option>
              <option value="VP9">VP9</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chat Moderators & Admins */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#FFD60A]" />
          <span>Moderadores del Chat</span>
        </h2>

        <div className="space-y-2 mb-4">
          {moderators.map((mod) => (
            <div
              key={mod.id}
              className="p-3 bg-[#21262D]/70 rounded-xl border border-white/5 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-white">{mod.name}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-[#0A84FF]/20 text-[#0A84FF]">
                    {mod.role}
                  </span>
                </div>
                <div className="flex gap-2 text-[10px] text-[#8B949E] mt-1">
                  <span>Ban: {mod.canBan ? 'Sí' : 'No'}</span>
                  <span>·</span>
                  <span>Timeout: {mod.canTimeout ? 'Sí' : 'No'}</span>
                  <span>·</span>
                  <span>Eliminar mensajes: {mod.canDeleteMessages ? 'Sí' : 'No'}</span>
                </div>
              </div>

              <button
                onClick={() => handleRemoveModerator(mod.id)}
                className="p-1.5 text-[#8B949E] hover:text-[#FF453A] transition-colors"
                title="Quitar permisos"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddModerator} className="flex gap-2">
          <input
            type="text"
            value={newModName}
            onChange={(e) => setNewModName(e.target.value)}
            placeholder="Usuario para añadir como moderador..."
            className="flex-1 px-3 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E]"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#21262D] hover:bg-[#30363D] text-white text-xs font-bold rounded-xl border border-white/10 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Añadir</span>
          </button>
        </form>
      </div>

      {/* Notifications Section */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#30D158]" />
          <span>Alertas y Notificaciones en Directo</span>
        </h2>

        <div className="space-y-3 text-xs">
          {Object.entries({
            follower: 'Alerta de nuevos seguidores',
            superChat: 'Sonido y pop-up de Super Chats',
            subscriber: 'Avisos de nuevas suscripciones',
            streamHealth: 'Notificaciones de pérdida de paquetes / bitrate bajo',
            botAlert: 'Alertas de moderación automática del bot',
          }).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between p-2.5 bg-[#21262D]/60 rounded-xl cursor-pointer">
              <span className="text-[#E6EDF3] font-medium">{label}</span>
              <input
                type="checkbox"
                checked={notifications[key as keyof typeof notifications]}
                onChange={() =>
                  setNotifications((prev) => ({
                    ...prev,
                    [key]: !prev[key as keyof typeof notifications],
                  }))
                }
                className="w-4 h-4 rounded accent-[#30D158] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
