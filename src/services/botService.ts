import { BotCommand, BotSettings, BotAuditLog } from '../types';

const COMMANDS_STORAGE_KEY = 'streamdash_bot_commands';
const SETTINGS_STORAGE_KEY = 'streamdash_bot_settings';

const DEFAULT_COMMANDS: BotCommand[] = [
  {
    id: '1',
    trigger: '!bienvenida',
    response: '¡Bienvenido al stream! 🎉 No olvides seguir el canal.',
    cooldownSec: 30,
    usageCount: 142,
    isActive: true,
    category: 'info',
    successRate: 97.2,
    viewerImpact: 38,
  },
  {
    id: '2',
    trigger: '!reglas',
    response: 'Reglas: 1) Respeto 2) No spam 3) Diviértete 🎮',
    cooldownSec: 60,
    usageCount: 87,
    isActive: true,
    category: 'moderation',
    successRate: 100.0,
    viewerImpact: 12,
  },
  {
    id: '3',
    trigger: '!discord',
    response: 'Únete a nuestro Discord: discord.gg/tucanal 💬',
    cooldownSec: 45,
    usageCount: 203,
    isActive: true,
    category: 'engagement',
    successRate: 94.6,
    viewerImpact: 61,
  },
  {
    id: '4',
    trigger: '!redes',
    response: 'Twitter: @TuCanal_ES | Instagram: @TuCanal_ES 📱',
    cooldownSec: 60,
    usageCount: 56,
    isActive: false,
    category: 'info',
    successRate: 89.3,
    viewerImpact: 9,
  },
  {
    id: '5',
    trigger: '!comandos',
    response: 'Comandos disponibles: !bienvenida !reglas !discord !redes',
    cooldownSec: 20,
    usageCount: 319,
    isActive: true,
    category: 'info',
    successRate: 98.7,
    viewerImpact: 74,
  },
];

const DEFAULT_SETTINGS: BotSettings = {
  botEnabled: true,
  antiSpamEnabled: true,
  capsFilter: true,
  linkFilter: true,
  repeatFilter: true,
  commandsFired: 47,
  spamBlocked: 12,
};

class BotService {
  private static _instance: BotService;
  private commands: BotCommand[] = [];
  private settings: BotSettings = DEFAULT_SETTINGS;
  private auditLogs: BotAuditLog[] = [
    {
      id: 'log_1',
      action: 'Bloqueado enlace no autorizado de user_x9',
      timestamp: 'Hace 5m',
      type: 'spam_blocked',
    },
    {
      id: 'log_2',
      action: 'Ejecutado comando !discord para @Carlos_V',
      timestamp: 'Hace 8m',
      type: 'command',
    },
    {
      id: 'log_3',
      action: 'Silenciado bot spammer por 300s',
      timestamp: 'Hace 14m',
      type: 'mod_action',
    },
  ];

  private constructor() {
    const savedCmds = localStorage.getItem(COMMANDS_STORAGE_KEY);
    this.commands = savedCmds ? JSON.parse(savedCmds) : DEFAULT_COMMANDS;

    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    this.settings = savedSettings ? JSON.parse(savedSettings) : DEFAULT_SETTINGS;
  }

  public static getInstance(): BotService {
    if (!BotService._instance) {
      BotService._instance = new BotService();
    }
    return BotService._instance;
  }

  public getCommands(): BotCommand[] {
    return [...this.commands];
  }

  public getSettings(): BotSettings {
    return { ...this.settings };
  }

  public getAuditLogs(): BotAuditLog[] {
    return [...this.auditLogs];
  }

  public updateSettings(partial: Partial<BotSettings>): BotSettings {
    this.settings = { ...this.settings, ...partial };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    return { ...this.settings };
  }

  public toggleCommand(id: string): void {
    this.commands = this.commands.map(cmd =>
      cmd.id === id ? { ...cmd, isActive: !cmd.isActive } : cmd
    );
    localStorage.setItem(COMMANDS_STORAGE_KEY, JSON.stringify(this.commands));
  }

  public deleteCommand(id: string): void {
    this.commands = this.commands.filter(cmd => cmd.id !== id);
    localStorage.setItem(COMMANDS_STORAGE_KEY, JSON.stringify(this.commands));
  }

  public addCommand(cmd: Omit<BotCommand, 'id' | 'usageCount' | 'successRate' | 'viewerImpact'>): BotCommand {
    const newCmd: BotCommand = {
      ...cmd,
      id: 'cmd_' + Date.now(),
      usageCount: 0,
      successRate: 100.0,
      viewerImpact: Math.floor(10 + Math.random() * 40),
    };
    this.commands = [newCmd, ...this.commands];
    localStorage.setItem(COMMANDS_STORAGE_KEY, JSON.stringify(this.commands));
    return newCmd;
  }
}

export const botService = BotService.getInstance();
