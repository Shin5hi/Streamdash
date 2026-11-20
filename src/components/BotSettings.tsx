import React, { useState } from 'react';
import {
  Bot,
  Shield,
  Plus,
  Trash2,
  Clock,
  Zap,
  X,
} from 'lucide-react';
import { BotCommand, BotSettings as IBotSettings } from '../types';
import { botService } from '../services/botService';

export const BotSettings: React.FC = () => {
  const [settings, setSettings] = useState<IBotSettings>(() => botService.getSettings());
  const [commands, setCommands] = useState<BotCommand[]>(() => botService.getCommands());
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTrigger, setNewTrigger] = useState('!');
  const [newResponse, setNewResponse] = useState('');
  const [newCategory, setNewCategory] = useState<'info' | 'moderation' | 'engagement' | 'fun'>('info');
  const [newCooldown, setNewCooldown] = useState(30);

  const handleToggleMaster = () => {
    const updated = botService.updateSettings({ botEnabled: !settings.botEnabled });
    setSettings(updated);
  };

  const handleToggleSetting = (key: keyof IBotSettings) => {
    const updated = botService.updateSettings({ [key]: !settings[key] });
    setSettings(updated);
  };

  const handleToggleCommand = (id: string) => {
    botService.toggleCommand(id);
    setCommands(botService.getCommands());
  };

  const handleDeleteCommand = (id: string) => {
    botService.deleteCommand(id);
    setCommands(botService.getCommands());
  };

  const handleAddCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.trim() || !newResponse.trim()) return;

    botService.addCommand({
      trigger: newTrigger.startsWith('!') ? newTrigger.trim() : `!${newTrigger.trim()}`,
      response: newResponse.trim(),
      category: newCategory,
      cooldownSec: newCooldown,
      isActive: true,
    });

    setCommands(botService.getCommands());
    setShowAddModal(false);
    setNewTrigger('!');
    setNewResponse('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-24 px-4 pt-4">
      {/* Header & Master Bot Switch */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md transition-colors ${
              settings.botEnabled ? 'bg-[#0A84FF] text-white' : 'bg-[#21262D] text-[#8B949E]'
            }`}>
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Configuración de StreamBot</span>
                <span className={`w-2.5 h-2.5 rounded-full ${settings.botEnabled ? 'bg-[#30D158] animate-pulse' : 'bg-[#8B949E]'}`} />
              </h1>
              <p className="text-xs text-[#8B949E]">
                Automatización de respuestas y moderación en YouTube
              </p>
            </div>
          </div>

          <button
            onClick={handleToggleMaster}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow ${
              settings.botEnabled
                ? 'bg-[#30D158] hover:bg-[#30D158]/90 text-black'
                : 'bg-[#21262D] hover:bg-[#30363D] text-[#8B949E] border border-white/10'
            }`}
          >
            {settings.botEnabled ? 'BOT ACTIVO' : 'BOT DESACTIVADO'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-white/10">
          <div className="flex items-center gap-3 p-3 bg-[#21262D]/60 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-[#0A84FF]/20 text-[#0A84FF] flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-[#8B949E] block">Comandos ejecutados</span>
              <span className="text-base font-black text-white">{settings.commandsFired}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[#21262D]/60 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-[#FF453A]/20 text-[#FF453A] flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs text-[#8B949E] block">Spam bloqueado</span>
              <span className="text-base font-black text-white">{settings.spamBlocked} mensajes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Spam Filter Protection Card */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#FF9500]" />
            <h2 className="text-sm font-bold text-white">Filtros Anti-Spam y Moderación</h2>
          </div>
          <span className="text-xs text-[#30D158] font-bold">Protección en tiempo real</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3.5 bg-[#21262D]/70 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Filtro Anti-Spam General</p>
              <p className="text-[11px] text-[#8B949E]">Detecta inundaciones de mensajes</p>
            </div>
            <input
              type="checkbox"
              checked={settings.antiSpamEnabled}
              onChange={() => handleToggleSetting('antiSpamEnabled')}
              className="w-4 h-4 rounded accent-[#0A84FF] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-[#21262D]/70 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Bloqueo de Enlaces</p>
              <p className="text-[11px] text-[#8B949E]">Solo mods pueden enviar URLs</p>
            </div>
            <input
              type="checkbox"
              checked={settings.linkFilter}
              onChange={() => handleToggleSetting('linkFilter')}
              className="w-4 h-4 rounded accent-[#0A84FF] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-[#21262D]/70 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Límite de Mayúsculas</p>
              <p className="text-[11px] text-[#8B949E]">Máximo 70% mayúsculas</p>
            </div>
            <input
              type="checkbox"
              checked={settings.capsFilter}
              onChange={() => handleToggleSetting('capsFilter')}
              className="w-4 h-4 rounded accent-[#0A84FF] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 bg-[#21262D]/70 rounded-xl border border-white/5">
            <div>
              <p className="text-xs font-bold text-white">Bloquear Repeticiones</p>
              <p className="text-[11px] text-[#8B949E]">Evita copiar y pegar repetitivo</p>
            </div>
            <input
              type="checkbox"
              checked={settings.repeatFilter}
              onChange={() => handleToggleSetting('repeatFilter')}
              className="w-4 h-4 rounded accent-[#0A84FF] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Bot Commands Management */}
      <div className="bg-[#161B22] border border-white/10 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#0A84FF]" />
              <span>Comandos de Chat ({commands.length})</span>
            </h2>
            <p className="text-xs text-[#8B949E]">Respuestas automáticas invocables por la audiencia</p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A84FF] hover:bg-[#0A84FF]/90 text-white text-xs font-bold transition-colors shadow"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo Comando</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {commands.map((cmd) => (
            <div
              key={cmd.id}
              className="p-3.5 rounded-xl bg-[#21262D]/70 border border-white/5 flex items-start justify-between gap-3 transition-colors hover:border-white/15"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-mono font-bold text-xs text-[#0A84FF] bg-[#0A84FF]/15 px-2 py-0.5 rounded">
                    {cmd.trigger}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-[#8B949E] px-1.5 py-0.5 rounded bg-black/40">
                    {cmd.category}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-[#8B949E]">
                    <Clock className="w-3 h-3" />
                    {cmd.cooldownSec}s cooldown
                  </span>
                  <span className="text-[10px] text-[#30D158] font-semibold">
                    {cmd.usageCount} usos
                  </span>
                </div>

                <p className="text-xs text-[#E6EDF3] leading-relaxed break-words font-medium">
                  {cmd.response}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-center">
                <button
                  onClick={() => handleToggleCommand(cmd.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                    cmd.isActive
                      ? 'bg-[#30D158]/15 border-[#30D158]/30 text-[#30D158]'
                      : 'bg-[#161B22] border-white/10 text-[#8B949E]'
                  }`}
                >
                  {cmd.isActive ? 'Activo' : 'Pausado'}
                </button>

                <button
                  onClick={() => handleDeleteCommand(cmd.id)}
                  className="p-1.5 rounded-lg text-[#8B949E] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors"
                  title="Eliminar comando"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Command Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161B22] border border-white/10 rounded-2xl max-w-md w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#0A84FF]" />
                Crear Nuevo Comando de Bot
              </span>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-[#8B949E] hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCommand} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#8B949E] uppercase mb-1">
                  Palabra Clave (Trigger)
                </label>
                <input
                  type="text"
                  required
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                  placeholder="!horarios"
                  className="w-full px-3.5 py-2.5 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#0A84FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#8B949E] uppercase mb-1">
                  Respuesta del Bot
                </label>
                <textarea
                  required
                  rows={3}
                  value={newResponse}
                  onChange={(e) => setNewResponse(e.target.value)}
                  placeholder="Directos todos los martes y jueves a las 20:00 CET 🎮"
                  className="w-full px-3.5 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#0A84FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#8B949E] uppercase mb-1">
                    Categoría
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as 'info' | 'moderation' | 'engagement' | 'fun')}
                    className="w-full px-3 py-2 bg-[#21262D] border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#0A84FF]"
                  >
                    <option value="info">Información</option>
                    <option value="moderation">Moderación</option>
                    <option value="engagement">Comunidad</option>
                    <option value="fun">Diversión</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#8B949E] uppercase mb-1">
                    Cooldown ({newCooldown}s)
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="120"
                    step="5"
                    value={newCooldown}
                    onChange={(e) => setNewCooldown(Number(e.target.value))}
                    className="w-full mt-2 accent-[#0A84FF] cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#8B949E] hover:text-white bg-[#21262D]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0A84FF] hover:bg-[#0A84FF]/90 shadow"
                >
                  Guardar Comando
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
