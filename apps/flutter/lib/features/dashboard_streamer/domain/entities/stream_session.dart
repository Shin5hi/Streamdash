/// Estado del directo.
enum StreamStatus { offline, starting, live, ending }

/// Métricas en tiempo real del directo.
class StreamMetrics {
  final int concurrentViewers;
  final int totalLikes;
  final int commentsPerMinute;
  final int newSubscribers;

  const StreamMetrics({
    this.concurrentViewers = 0,
    this.totalLikes = 0,
    this.commentsPerMinute = 0,
    this.newSubscribers = 0,
  });

  static const StreamMetrics zero = StreamMetrics();

  StreamMetrics copyWith({
    int? concurrentViewers,
    int? totalLikes,
    int? commentsPerMinute,
    int? newSubscribers,
  }) {
    return StreamMetrics(
      concurrentViewers: concurrentViewers ?? this.concurrentViewers,
      totalLikes: totalLikes ?? this.totalLikes,
      commentsPerMinute: commentsPerMinute ?? this.commentsPerMinute,
      newSubscribers: newSubscribers ?? this.newSubscribers,
    );
  }
}

/// Sesión de streaming que el streamer gestiona desde el dashboard.
class StreamSession {
  final StreamStatus status;
  final String title;
  final String category;
  final String channelName;
  final Duration elapsed;
  final StreamMetrics metrics;

  const StreamSession({
    this.status = StreamStatus.offline,
    this.title = 'Directo en vivo',
    this.category = 'Entretenimiento',
    this.channelName = 'Streamdash',
    this.elapsed = Duration.zero,
    this.metrics = StreamMetrics.zero,
  });

  bool get isLive =>
      status == StreamStatus.starting || status == StreamStatus.live;

  StreamSession copyWith({
    StreamStatus? status,
    String? title,
    String? category,
    String? channelName,
    Duration? elapsed,
    StreamMetrics? metrics,
  }) {
    return StreamSession(
      status: status ?? this.status,
      title: title ?? this.title,
      category: category ?? this.category,
      channelName: channelName ?? this.channelName,
      elapsed: elapsed ?? this.elapsed,
      metrics: metrics ?? this.metrics,
    );
  }
}
