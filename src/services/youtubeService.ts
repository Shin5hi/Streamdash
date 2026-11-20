import { YTStreamMetrics, YTLiveChatMessage, RecordedStream, StreamAlert, StreamAlertType } from '../types';

class YouTubeService {
  private static _instance: YouTubeService;
  private metricsListeners: Array<(metrics: YTStreamMetrics) => void> = [];
  private chatListeners: Array<(message: YTLiveChatMessage) => void> = [];
  private alertListeners: Array<(alerts: StreamAlert[]) => void> = [];
  private updateTimer: number | null = null;
  private chatTimer: number | null = null;
  private alertTimer: number | null = null;

  private currentMetrics: YTStreamMetrics = {
    title: 'Late Night Gaming Session — Elden Ring DLC & Viewer Battles',
    concurrentViewers: 3420,
    totalLikes: 890,
    totalComments: 142,
    newSubscribers: 28,
    superChatRevenue: 185.50,
    superChatCount: 14,
    streamDuration: '01:45:22',
    thumbnailUrl: 'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=800',
    channelName: 'StreamerPro ES',
    channelAvatarUrl: 'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
    isLive: true,
    format: 'normal',
  };

  private recordedStreams: RecordedStream[] = [
    {
      id: '1',
      videoId: 'v1',
      title: 'Late Night Gaming Session — Elden Ring DLC',
      thumbnailUrl: 'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=400',
      publishedAt: '2026-08-19T22:30:00Z',
      durationLabel: '3:47:00',
      peakViewers: 4821,
      likeCount: 312,
      recorded: true,
      viewCount: 14200,
    },
    {
      id: '2',
      videoId: 'v2',
      title: 'Chill Coding Stream — Full Stack Dev & Live Bot Setup',
      thumbnailUrl: 'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=400',
      publishedAt: '2026-08-17T18:00:00Z',
      durationLabel: '2:12:00',
      peakViewers: 1340,
      likeCount: 98,
      recorded: true,
      viewCount: 5600,
    },
    {
      id: '3',
      videoId: 'v3',
      title: 'Q&A + Subscriber Milestones & Setup Tour 🎉',
      thumbnailUrl: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=400&auto=format&fit=crop',
      publishedAt: '2026-08-14T20:00:00Z',
      durationLabel: '1:58:00',
      peakViewers: 7203,
      likeCount: 541,
      recorded: true,
      viewCount: 28900,
    },
    {
      id: '4',
      videoId: 'v4',
      title: 'Shorts Live Marathon: Speedrunning Boss Fights',
      thumbnailUrl: 'https://images.pexels.com/photos/7915357/pexels-photo-7915357.jpeg?auto=compress&cs=tinysrgb&w=400',
      publishedAt: '2026-08-10T16:15:00Z',
      durationLabel: '0:54:12',
      peakViewers: 3190,
      likeCount: 420,
      recorded: true,
      viewCount: 8900,
    },
  ];

  private mockAuthors = [
    { name: 'Alex_Gamer99', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=100' },
    { name: 'ClaraStreams', avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?w=100' },
    { name: 'Carlos_V', avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=100' },
    { name: 'Marta_Plays', avatar: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?w=100' },
    { name: 'DavidPro', avatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?w=100' },
  ];

  private mockComments = [
    '¡Qué jugada épica! 🔥',
    'Saludos desde México 🇲🇽',
    'GG bro!',
    '¿Qué configuración de gráficos usas?',
    'Ese boss es durísimo, ten cuidado con el ataque cargado',
    'Vamos por esa victoria 🚀',
    'Stream legendario hoy!',
    'Sub número 12,400! 🎉',
  ];

  private streamSeconds = 6322;

  private recentAlerts: StreamAlert[] = [
    {
      id: 'alert_init_1',
      type: 'superchat',
      username: 'Carlos_V',
      avatarUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=100',
      message: '¡Vamos a por esa victoria épica! 🚀',
      amount: '€10.00',
      tierColor: '#FFD600',
      timestamp: 'Hace 1m',
      isRead: false,
    },
    {
      id: 'alert_init_2',
      type: 'subscriber',
      username: 'Lucia_GG',
      avatarUrl: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?w=100',
      message: 'Se ha suscrito al canal',
      timestamp: 'Hace 3m',
      isRead: false,
    },
    {
      id: 'alert_init_3',
      type: 'member',
      username: 'Alex_Gamer99',
      avatarUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?w=100',
      message: 'Renovó su membresía Nivel Pro (4 meses)',
      timestamp: 'Hace 6m',
      isRead: true,
    },
  ];

  private constructor() {
    this.startMockStream();
  }

  public static getInstance(): YouTubeService {
    if (!YouTubeService._instance) {
      YouTubeService._instance = new YouTubeService();
    }
    return YouTubeService._instance;
  }

  public subscribeMetrics(listener: (metrics: YTStreamMetrics) => void): () => void {
    this.metricsListeners.push(listener);
    listener({ ...this.currentMetrics });
    return () => {
      this.metricsListeners = this.metricsListeners.filter(l => l !== listener);
    };
  }

  public subscribeChat(listener: (message: YTLiveChatMessage) => void): () => void {
    this.chatListeners.push(listener);
    return () => {
      this.chatListeners = this.chatListeners.filter(l => l !== listener);
    };
  }

  public subscribeAlerts(listener: (alerts: StreamAlert[]) => void): () => void {
    this.alertListeners.push(listener);
    listener([...this.recentAlerts]);
    return () => {
      this.alertListeners = this.alertListeners.filter(l => l !== listener);
    };
  }

  private pushAlert(alert: StreamAlert): void {
    this.recentAlerts = [alert, ...this.recentAlerts.slice(0, 29)];
    this.alertListeners.forEach(l => l([...this.recentAlerts]));
  }

  public startMockStream(): void {
    if (this.updateTimer) return;

    this.updateTimer = window.setInterval(() => {
      if (!this.currentMetrics.isLive) return;

      this.streamSeconds += 2;
      const hours = this.formatTime(this.streamSeconds);

      const delta = Math.floor((Math.random() - 0.48) * 15);
      const newViewers = Math.max(120, this.currentMetrics.concurrentViewers + delta);
      const newLikes = this.currentMetrics.totalLikes + (Math.random() > 0.4 ? 1 : 0);
      const newComments = Math.floor(130 + Math.random() * 35);

      this.currentMetrics = {
        ...this.currentMetrics,
        concurrentViewers: newViewers,
        totalLikes: newLikes,
        totalComments: newComments,
        streamDuration: hours,
      };

      this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));
    }, 2000);

    this.chatTimer = window.setInterval(() => {
      if (!this.currentMetrics.isLive) return;

      const randomAuthor = this.mockAuthors[Math.floor(Math.random() * this.mockAuthors.length)];
      const randomText = this.mockComments[Math.floor(Math.random() * this.mockComments.length)];

      const isSuperChat = Math.random() < 0.12;
      let amount: string | undefined;
      let tierColor: string | undefined;

      if (isSuperChat) {
        const amounts = [
          { val: '€2.00', color: '#1E88E5', num: 2 },
          { val: '€5.00', color: '#00E676', num: 5 },
          { val: '€10.00', color: '#FFD600', num: 10 },
          { val: '€50.00', color: '#E91E63', num: 50 },
        ];
        const chosen = amounts[Math.floor(Math.random() * amounts.length)];
        amount = chosen.val;
        tierColor = chosen.color;

        this.currentMetrics.superChatRevenue += chosen.num;
        this.currentMetrics.superChatCount += 1;
        this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));

        this.pushAlert({
          id: 'alert_sc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
          type: 'superchat',
          username: randomAuthor.name,
          avatarUrl: randomAuthor.avatar,
          message: randomText,
          amount,
          tierColor,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isRead: false,
        });
      }

      const newMsg: YTLiveChatMessage = {
        id: 'yt_msg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        authorName: randomAuthor.name,
        authorAvatarUrl: randomAuthor.avatar,
        message: randomText,
        publishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isOwner: false,
        isModerator: Math.random() < 0.15,
        isSponsor: Math.random() < 0.25,
        isSuperChat,
        superChatAmount: amount,
        superChatTierColor: tierColor,
      };

      this.chatListeners.forEach(l => l(newMsg));
    }, 3200);

    this.alertTimer = window.setInterval(() => {
      if (!this.currentMetrics.isLive) return;

      const randomAuthor = this.mockAuthors[Math.floor(Math.random() * this.mockAuthors.length)];
      const roll = Math.random();

      if (roll < 0.65) {
        this.currentMetrics = {
          ...this.currentMetrics,
          newSubscribers: this.currentMetrics.newSubscribers + 1,
        };
        this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));

        this.pushAlert({
          id: 'alert_sub_' + Date.now(),
          type: 'subscriber',
          username: randomAuthor.name,
          avatarUrl: randomAuthor.avatar,
          message: 'Se ha suscrito al canal',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isRead: false,
        });
      } else if (roll < 0.9) {
        this.pushAlert({
          id: 'alert_mem_' + Date.now(),
          type: 'member',
          username: randomAuthor.name,
          avatarUrl: randomAuthor.avatar,
          message: 'Se unió como Miembro del Canal',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isRead: false,
        });
      } else {
        this.pushAlert({
          id: 'alert_mile_' + Date.now(),
          type: 'milestone',
          username: this.currentMetrics.channelName,
          avatarUrl: this.currentMetrics.channelAvatarUrl,
          message: `¡${this.currentMetrics.totalLikes.toLocaleString()} likes alcanzados en el directo!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isRead: false,
        });
      }
    }, 8500);
  }

  private formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  public getRecordedStreams(): RecordedStream[] {
    return [...this.recordedStreams];
  }

  public deleteRecordedStream(id: string): void {
    this.recordedStreams = this.recordedStreams.filter(s => s.id !== id);
  }

  public startBroadcast(title: string, format: 'normal' | 'short' = 'normal'): void {
    this.streamSeconds = 0;
    this.currentMetrics = {
      ...this.currentMetrics,
      title,
      isLive: true,
      format,
      streamDuration: '00:00:00',
      concurrentViewers: format === 'short' ? 2100 : 3400,
    };
    this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));
  }

  public stopBroadcast(): void {
    this.currentMetrics = {
      ...this.currentMetrics,
      isLive: false,
    };
    this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));
  }

  public sendUserMessage(text: string): YTLiveChatMessage {
    const msg: YTLiveChatMessage = {
      id: 'local_' + Date.now(),
      authorName: 'You (Streamer)',
      authorAvatarUrl: this.currentMetrics.channelAvatarUrl || '',
      message: text,
      publishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwner: true,
    };
    this.chatListeners.forEach(l => l(msg));
    return msg;
  }

  public markAllAlertsRead(): void {
    this.recentAlerts = this.recentAlerts.map(a => ({ ...a, isRead: true }));
    this.alertListeners.forEach(l => l([...this.recentAlerts]));
  }

  public clearAlerts(): void {
    this.recentAlerts = [];
    this.alertListeners.forEach(l => l([]));
  }

  public triggerTestAlert(type: StreamAlertType = 'subscriber'): void {
    const randomAuthor = this.mockAuthors[Math.floor(Math.random() * this.mockAuthors.length)];
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (type === 'superchat') {
      this.currentMetrics = {
        ...this.currentMetrics,
        superChatRevenue: this.currentMetrics.superChatRevenue + 10,
        superChatCount: this.currentMetrics.superChatCount + 1,
      };
      this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));

      this.pushAlert({
        id: 'alert_test_' + Date.now(),
        type: 'superchat',
        username: randomAuthor.name,
        avatarUrl: randomAuthor.avatar,
        message: '¡Alerta de prueba! Gran stream 🔥',
        amount: '€10.00',
        tierColor: '#FFD600',
        timestamp: now,
        isRead: false,
      });
      return;
    }

    if (type === 'member') {
      this.pushAlert({
        id: 'alert_test_' + Date.now(),
        type: 'member',
        username: randomAuthor.name,
        avatarUrl: randomAuthor.avatar,
        message: 'Se unió como Miembro del Canal (Prueba)',
        timestamp: now,
        isRead: false,
      });
      return;
    }

    this.currentMetrics = {
      ...this.currentMetrics,
      newSubscribers: this.currentMetrics.newSubscribers + 1,
    };
    this.metricsListeners.forEach(l => l({ ...this.currentMetrics }));

    this.pushAlert({
      id: 'alert_test_' + Date.now(),
      type: 'subscriber',
      username: randomAuthor.name,
      avatarUrl: randomAuthor.avatar,
      message: 'Se ha suscrito al canal',
      timestamp: now,
      isRead: false,
    });
  }
}

export const youTubeService = YouTubeService.getInstance();
