import React, { useState } from 'react';
import {
  History,
  Play,
  Trash2,
  Eye,
  ThumbsUp,
  Calendar,
  X,
  RefreshCw,
  Video,
} from 'lucide-react';
import { RecordedStream } from '../types';
import { youTubeService } from '../services/youtubeService';

export const StreamHistory: React.FC = () => {
  const [streams, setStreams] = useState<RecordedStream[]>(() => youTubeService.getRecordedStreams());
  const [selectedStream, setSelectedStream] = useState<RecordedStream | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<RecordedStream | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setStreams(youTubeService.getRecordedStreams());
      setIsRefreshing(false);
    }, 400);
  };

  const confirmDelete = () => {
    if (!deleteCandidate) return;
    youTubeService.deleteRecordedStream(deleteCandidate.id);
    setStreams(youTubeService.getRecordedStreams());
    setDeleteCandidate(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 px-4 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-[#FFD60A]" />
            <span>Historial de Emisiones</span>
          </h1>
          <p className="text-xs text-[#8B949E]">
            Directos grabados y métricas acumuladas de tus streams pasados
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="p-2 rounded-xl bg-[#161B22] hover:bg-[#21262D] border border-white/10 text-white transition-colors"
          title="Actualizar historial"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Broadcasts List */}
      {streams.length === 0 ? (
        <div className="text-center py-16 bg-[#161B22] rounded-2xl border border-white/10 p-6">
          <History className="w-12 h-12 text-[#8B949E] mx-auto mb-3 opacity-40" />
          <p className="text-white font-bold text-base">No hay emisiones grabadas</p>
          <p className="text-xs text-[#8B949E] mt-1">
            Los directos finalizados aparecerán automáticamente en esta sección.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {streams.map((stream) => (
            <div
              key={stream.id}
              className="bg-[#161B22] border border-white/10 rounded-2xl p-3.5 sm:p-4 hover:border-white/20 transition-all shadow-md flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
            >
              {/* Thumbnail + Duration */}
              <div
                onClick={() => setSelectedStream(stream)}
                className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-black shrink-0 cursor-pointer group"
              >
                <img
                  src={stream.thumbnailUrl}
                  alt={stream.title}
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-[#FF3B30] text-white flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm text-[10px] font-mono font-bold text-white">
                  {stream.durationLabel}
                </span>
              </div>

              {/* Information */}
              <div className="flex-1 min-w-0">
                <h3
                  onClick={() => setSelectedStream(stream)}
                  className="text-sm font-bold text-white hover:text-[#0A84FF] transition-colors cursor-pointer line-clamp-2 leading-snug"
                >
                  {stream.title}
                </h3>

                <div className="flex items-center gap-3 text-xs text-[#8B949E] mt-2 flex-wrap font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(stream.publishedAt).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="flex items-center gap-1 text-[#0A84FF]">
                    <Eye className="w-3.5 h-3.5" />
                    {stream.peakViewers.toLocaleString()} pico viewers
                  </span>
                  <span className="flex items-center gap-1 text-[#FF3B30]">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {stream.likeCount.toLocaleString()} likes
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  onClick={() => setSelectedStream(stream)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#21262D] hover:bg-[#30363D] text-[#E6EDF3] text-xs font-bold transition-colors"
                >
                  <Play className="w-3 h-3 fill-current text-[#FF3B30]" />
                  <span>Ver Replay</span>
                </button>

                <button
                  onClick={() => setDeleteCandidate(stream)}
                  className="p-2 rounded-xl bg-[#21262D] hover:bg-[#FF453A]/20 text-[#8B949E] hover:text-[#FF453A] transition-colors"
                  title="Eliminar grabación"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Video Replay Modal */}
      {selectedStream && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161B22] border border-white/10 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <Video className="w-4 h-4 text-[#FF3B30]" />
                Reproductor de Emisión Grabada
              </span>
              <button
                onClick={() => setSelectedStream(null)}
                className="p-1 rounded-lg text-[#8B949E] hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-black flex items-center justify-center">
              <img
                src={selectedStream.thumbnailUrl}
                alt={selectedStream.title}
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                <div className="w-16 h-16 rounded-full bg-[#FF3B30] text-white flex items-center justify-center shadow-2xl mb-3 transform hover:scale-110 transition-transform cursor-pointer">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </div>
                <span className="text-xs font-mono font-bold text-white bg-black/80 px-3 py-1 rounded-full">
                  Duración total: {selectedStream.durationLabel}
                </span>
              </div>
            </div>

            <div className="p-5">
              <h2 className="text-base font-bold text-white leading-snug">
                {selectedStream.title}
              </h2>
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                <div className="p-3 bg-[#21262D] rounded-xl">
                  <span className="text-[11px] text-[#8B949E] block">Pico de Espectadores</span>
                  <span className="text-sm font-black text-[#0A84FF]">
                    {selectedStream.peakViewers.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 bg-[#21262D] rounded-xl">
                  <span className="text-[11px] text-[#8B949E] block">Me Gusta</span>
                  <span className="text-sm font-black text-[#FF3B30]">
                    {selectedStream.likeCount.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 bg-[#21262D] rounded-xl">
                  <span className="text-[11px] text-[#8B949E] block">Visualizaciones</span>
                  <span className="text-sm font-black text-[#30D158]">
                    {selectedStream.viewCount?.toLocaleString() || '14,200'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161B22] border border-white/10 rounded-2xl max-w-sm w-full p-5 shadow-2xl">
            <h3 className="text-base font-bold text-white">¿Eliminar del historial?</h3>
            <p className="text-xs text-[#8B949E] mt-2 leading-relaxed">
              Esta acción eliminará el registro de la emisión &ldquo;{deleteCandidate.title}&rdquo; de tu panel.
            </p>

            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setDeleteCandidate(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white bg-[#21262D] transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-[#FF453A] hover:bg-[#FF453A]/90 transition-colors shadow"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
