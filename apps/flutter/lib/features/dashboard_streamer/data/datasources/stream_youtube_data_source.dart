import 'dart:async';

import '../../domain/entities/stream_session.dart';
import 'stream_data_source.dart';
import 'youtube_live_api_client.dart';
import 'youtube_live_snapshot.dart';

/// Fuente de datos **real** de YouTube Live.
///
/// Implementa [StreamDataSource] sondeando la API de YouTube cada
/// [pollInterval] y traduciendo [YouTubeLiveSnapshot] a [StreamSession].
///
/// Reglas de comportamiento (robustez ante todo):
///  - **Nunca lanza** al resto de la app: si la red falla o no hay directo,
///    degrada con elegancia (mantiene el último estado conocido o marca
///    `offline`).
///  - Al no encontrar directo activo, publica una sesión `offline` con el
///    nombre del canal real si se conoció alguna vez.
///  - `concurrentViewers`/`likeCount` provienen de datos reales; métricas que
///    YouTube no expone en estos endpoints (p. ej. comentarios/minuto o nuevos
///    suscriptores) se dejan a 0 en lugar de inventarlas.
class StreamYouTubeDataSource implements StreamDataSource {
  StreamYouTubeDataSource({
    required YouTubeLiveApiClient client,
    this.channelName = 'Streamdash',
    this.pollInterval = const Duration(seconds: 15),
    String? Function()? accessTokenProvider,
  })  : _client = client,
        _accessTokenProvider = accessTokenProvider;

  final YouTubeLiveApiClient _client;

  /// Proveedor opcional del token Bearer de OAuth (scope `youtube.readonly`).
  /// Si es `null` o devuelve `null`, la lectura usa la API key pública.
  final String? Function()? _accessTokenProvider;

  /// Nombre mostrado del canal hasta que la API revele el real.
  final String channelName;

  /// Cadencia de sondeo a la API de YouTube.
  final Duration pollInterval;

  final StreamController<StreamSession> _controller =
      StreamController<StreamSession>.broadcast();

  StreamSession _session = const StreamSession();
  Timer? _pollTimer;

  /// Título/categoría locales; el botón "INICIAR" solo arranca la observación
  /// del canal (no crea el directo: eso se hace desde YouTube/OBS).
  String _title = 'Directo en vivo';
  String _category = 'Entretenimiento';

  @override
  StreamSession get current => _session;

  @override
  Stream<StreamSession> watch() => _controller.stream;

  @override
  Future<void> start({required String title, required String category}) async {
    _title = title;
    _category = category;
    // Refleja inmediatamente la intención de "en marcha" y sondea ya.
    _session = _session.copyWith(
      status: StreamStatus.starting,
      title: _title,
      category: _category,
    );
    _emit();

    await _pollOnce();
    _pollTimer?.cancel();
    _pollTimer = Timer.periodic(pollInterval, (_) => _pollOnce());
  }

  @override
  Future<void> updateInfo({String? title, String? category}) async {
    // La API de YouTube no permite reescribir el título del vídeo en directo
    // desde estas credenciales de solo lectura; se conserva localmente para la
    // UI. Persistir requeriría OAuth con scope `youtube` (no readonly).
    _title = title ?? _title;
    _category = category ?? _category;
    _session = _session.copyWith(title: _title, category: _category);
    _emit();
  }

  @override
  Future<void> end() async {
    _pollTimer?.cancel();
    _pollTimer = null;
    _session = StreamSession(
      status: StreamStatus.offline,
      title: _title,
      category: _category,
      channelName: _session.channelName.isEmpty ? channelName : _session.channelName,
    );
    _emit();
  }

  /// Una consulta puntual a la API; convierte el resultado en sesión.
  Future<void> _pollOnce() async {
    final YouTubeLiveSnapshot? snap = await _client.fetchActiveLive(
      accessToken: _accessTokenProvider?.call(),
    );

    if (snap == null || !snap.isLive) {
      // Sin directo activo ahora mismo.
      _session = StreamSession(
        status: StreamStatus.offline,
        title: _title,
        category: _category,
        channelName: _session.channelName.isEmpty ? channelName : _session.channelName,
        metrics: StreamMetrics.zero,
      );
      _emit();
      return;
    }

    final DateTime? started = snap.startedAt;
    final Duration elapsed =
        started == null ? Duration.zero : DateTime.now().toUtc().difference(started);
    final Duration safeElapsed =
        elapsed.isNegative ? Duration.zero : elapsed;

    _session = StreamSession(
      status: StreamStatus.live,
      title: snap.title.isEmpty ? _title : snap.title,
      category: _category,
      channelName: snap.channelName.isEmpty ? channelName : snap.channelName,
      elapsed: safeElapsed,
      metrics: StreamMetrics(
        concurrentViewers: snap.concurrentViewers,
        totalLikes: snap.likeCount,
        // YouTube no expone estos dos por estos endpoints: 0 en lugar de fingir.
        commentsPerMinute: 0,
        newSubscribers: 0,
      ),
    );
    _emit();
  }

  void _emit() {
    if (!_controller.isClosed) _controller.add(_session);
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    _pollTimer = null;
    _controller.close();
  }
}
