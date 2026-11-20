export interface UserSession {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  token: string;
  createdAt: string;
}

export interface AuthResult {
  success: boolean;
  errorMessage?: string;
  session?: UserSession;
}

// YouTube Models
export interface YTStreamMetrics {
  title: string;
  concurrentViewers: number;
  totalLikes: number;
  totalComments: number; // msgs/min
  newSubscribers: number;
  superChatRevenue: number;
  superChatCount: number;
  streamDuration: string;
  thumbnailUrl: string;
  channelName: string;
  channelAvatarUrl?: string;
  isLive: boolean;
  format?: 'normal' | 'short';
}

export interface YTLiveChatMessage {
  id: string;
  authorName: string;
  authorAvatarUrl: string;
  message: string;
  publishedAt: string;
  isOwner?: boolean;
  isModerator?: boolean;
  isSponsor?: boolean;
  isSuperChat?: boolean;
  superChatAmount?: string;
  superChatTierColor?: string;
}

export interface RecordedStream {
  id: string;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  durationLabel: string;
  peakViewers: number;
  likeCount: number;
  recorded: boolean;
  viewCount?: number;
}

export type StreamAlertType = 'subscriber' | 'superchat' | 'member' | 'milestone';

export interface StreamAlert {
  id: string;
  type: StreamAlertType;
  username: string;
  avatarUrl?: string;
  message?: string;
  amount?: string;
  tierColor?: string;
  timestamp: string;
  isRead: boolean;
}

// Bot Models
export interface BotCommand {
  id: string;
  trigger: string;
  response: string;
  cooldownSec: number;
  usageCount: number;
  isActive: boolean;
  category: 'info' | 'moderation' | 'engagement' | 'fun';
  successRate: number;
  viewerImpact: number;
}

export interface BotSettings {
  botEnabled: boolean;
  antiSpamEnabled: boolean;
  capsFilter: boolean;
  linkFilter: boolean;
  repeatFilter: boolean;
  commandsFired: number;
  spamBlocked: number;
}

export interface BotAuditLog {
  id: string;
  action: string;
  targetUser?: string;
  timestamp: string;
  type: 'command' | 'spam_blocked' | 'mod_action';
}

// Account & Preferences
export interface ChannelAccount {
  id: string;
  name: string;
  subscribers: string;
  avatar: string;
  connected: boolean;
  primary: boolean;
  platform: 'youtube';
}

export interface ModeratorAdmin {
  id: string;
  name: string;
  avatar: string;
  role: 'Admin' | 'Moderador';
  canBan: boolean;
  canTimeout: boolean;
  canDeleteMessages: boolean;
  canPinMessages: boolean;
  canManageBot: boolean;
}

export interface StreamQualityConfig {
  resolution: '720p' | '1080p' | '1440p' | '4K';
  fps: '30' | '60';
  bitrateKbps: number;
  encoder: 'H.264' | 'H.265' | 'VP9';
  adaptiveBitrate: boolean;
}

export interface NotificationPrefs {
  notifNewFollower: boolean;
  notifSuperChat: boolean;
  notifNewSubscriber: boolean;
  notifStreamHealth: boolean;
  notifChatMention: boolean;
  notifBotAlert: boolean;
}
