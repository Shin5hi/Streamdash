/// Instantánea inmutable con las métricas reales de un directo de YouTube.
///
/// No depende de Flutter: es un modelo puro de la capa de datos que se
/// construye a partir del JSON de `videos.list`
/// (`part=liveStreamingDetails,statistics,snippet`).
class YouTubeLiveSnapshot {
  const YouTubeLiveSnapshot({
    required this.videoId,
    required this.title,
    required this.categoryId,
    required this.channelName,
    required this.concurrentViewers,
    required this.likeCount,
    this.startedAt,
    this.endedAt,
  });

  final String videoId;
  final String title;
  final String categoryId;

  /// Nombre del canal (`snippet.channelTitle`).
  final String channelName;

  /// Espectadores simultáneos reales (`liveStreamingDetails.concurrentViewers`).
  /// Puede ser 0 si YouTube aún no publica el dato.
  final int concurrentViewers;

  /// "Me gusta" acumulados (`statistics.likeCount`).
  final int likeCount;

  /// Instante real de comienzo (`liveStreamingDetails.actualStartTime`).
  final DateTime? startedAt;

  /// Instante en que terminó el directo (`liveStreamingDetails.actualEndTime`).
  /// Si existe, el directo ya acabó.
  final DateTime? endedAt;

  /// `true` cuando hay un vídeo y su directo todavía no ha terminado.
  bool get isLive => videoId.isNotEmpty && endedAt == null;

  factory YouTubeLiveSnapshot.fromJson(Map<String, dynamic> json) {
    int asInt(dynamic value) =>
        value is int ? value : int.tryParse('${value ?? ''}') ?? 0;

    final Map live = json['liveStreamingDetails'] is Map
        ? json['liveStreamingDetails'] as Map
        : const {};
    final Map stats = json['statistics'] is Map
        ? json['statistics'] as Map
        : const {};
    final Map snippet =
        json['snippet'] is Map ? json['snippet'] as Map : const {};

    final Object? rawStart =
        live['actualStartTime'] ?? live['scheduledStartTime'];
    final DateTime? started =
        rawStart is String ? DateTime.tryParse(rawStart) : null;

    final Object? rawEnd = live['actualEndTime'];
    final DateTime? ended =
        rawEnd is String ? DateTime.tryParse(rawEnd) : null;

    return YouTubeLiveSnapshot(
      videoId: (json['id'] ?? '').toString(),
      title: (snippet['title'] ?? 'Directo en vivo').toString(),
      categoryId: (snippet['categoryId'] ?? '').toString(),
      channelName: (snippet['channelTitle'] ?? '').toString(),
      concurrentViewers: asInt(live['concurrentViewers']),
      likeCount: asInt(stats['likeCount']),
      startedAt: started,
      endedAt: ended,
    );
  }
}
