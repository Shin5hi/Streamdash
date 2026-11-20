import React, { useState } from 'react';
import {
  Tv,
  X,
  Radio,
  Smartphone,
  Video,
  CheckCircle2,
} from 'lucide-react';
import { youTubeService } from '../services/youtubeService';

interface YouTubeChannelConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const YouTubeChannelConnectModal: React.FC<YouTubeChannelConnectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [channelId, setChannelId] = useState('UC1234567890');
  const [apiKey, setApiKey] = useState('');
  const [streamTitle, setStreamTitle] = useState('Directo de StreamDash');
  const [selectedFormat, setSelectedFormat] = useState<'normal' | 'short'>('normal');
  const [mode, setMode] = useState<'connect' | 'startStream'>('connect');

  if (!isOpen) return null;

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    setMode('startStream');
  };

  const handleStart = () => {
    youTubeService.startBroadcast(streamTitle, selectedFormat);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#161B22] border border-white/10 rounded-2xl max-w-md w-full p-5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF3B30]/20 text-[#FF3B30] flex items-center justify-center">
              <Tv className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Canal de YouTube</h2>
              <p className="text-[11px] text-[#8B949E]">Conexión y configuración de emisión</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8B949E] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher inside modal */}
        <div className="flex bg-[#21262D] p-1 rounded-xl mb-4">
          <button
            onClick={() => setMode('connect')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'connect' ? 'bg-[#FF3B30] text-white shadow' : 'text-[#8B949E] hover:text-white'
            }`}
          >
            Vincular Canal
          </button>
          <button
            onClick={() => setMode('startStream')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mode === 'startStream' ? 'bg-[#FF3B30] text-white shadow' : 'text-[#8B949E] hover:text-white'
            }`}
          >
            Iniciar Emisión
          </button>
        </div>

        {mode === 'connect' ? (
          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-1">
                ID del Canal de YouTube
              </label>
              <input
                type="text"
                required
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                placeholder="UCxxxxxxxxxxxxxxxxx"
                className="w-full px-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#FF3B30]"
              />
              <p className="text-[10px] text-[#8B949E] mt-1">
                Encuéntralo en YouTube Studio &gt; Personalización &gt; Información básica
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-1">
                Clave de API de YouTube (Opcional)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#FF3B30]"
              />
            </div>

            <div className="p-3 bg-[#21262D]/60 rounded-xl border border-white/5 flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#30D158]/20 text-[#30D158] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-white">Canal Verificado</p>
                <p className="text-[11px] text-[#8B949E]">StreamerPro ES · 12.4K suscriptores</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white bg-[#21262D]"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#FF3B30] hover:bg-[#FF3B30]/90 shadow"
              >
                Guardar y Continuar
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-1">
                Título del Directo
              </label>
              <input
                type="text"
                value={streamTitle}
                onChange={(e) => setStreamTitle(e.target.value)}
                placeholder="Ej. Noche de Gaming & Charlas"
                className="w-full px-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#FF3B30]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8B949E] mb-2">
                Formato de Transmisión
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedFormat('normal')}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedFormat === 'normal'
                      ? 'bg-[#FF3B30]/15 border-[#FF3B30] text-white shadow-md'
                      : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
                  }`}
                >
                  <Video className="w-5 h-5 mb-1.5 text-[#FF3B30]" />
                  <p className="text-xs font-bold text-white">Directo Normal</p>
                  <p className="text-[10px] text-[#8B949E]">Formato horizontal 16:9 tradicional</p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedFormat('short')}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    selectedFormat === 'short'
                      ? 'bg-[#6E40C9]/20 border-[#6E40C9] text-white shadow-md'
                      : 'bg-[#21262D] border-white/10 text-[#8B949E] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-5 h-5 mb-1.5 text-[#A970FF]" />
                  <p className="text-xs font-bold text-white">Directo en Shorts</p>
                  <p className="text-[10px] text-[#8B949E]">Formato vertical 9:16 para móviles</p>
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white bg-[#21262D]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleStart}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#FF3B30] hover:bg-[#FF3B30]/90 shadow flex items-center gap-1.5"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>Iniciar Transmisión</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
