import 'dart:async';
import 'dart:math';

import '../../domain/entities/stream_session.dart';
import 'stream_data_source.dart';

/// Fuente de datos local (demostración): simula las métricas de YouTube
/// Live en tiempo real.
///
/// Implementa [StreamDataSource], de modo que es intercambiable por la fuente
/// real de YouTube sin tocar dominio ni presentación. Se usa cuando no hay
/// credenciales configuradas.
class StreamLocalDataSource implements StreamDataSource {
  final Random _random = Random();

  StreamSession _session = const StreamSession();
  @override
  StreamSession get current => _session;

  final StreamController<StreamSession> _controller =
      StreamController<StreamSession>.broadcast();

  Timer? _ticker;

  @override
  Stream<StreamSession> watch() => _controller.stream;

  @override
  Future<void> start({required String title, required String category}) async {
    _session = _session.copyWith(
      status: StreamStatus.starting,
      title: title,
      category: category,
      elapsed: Duration.zero,
      metrics: const StreamMetrics(
        concurrentViewers: 12,
        totalLikes: 3,
        commentsPerMinute: 2,
        newSubscribers: 0,
      ),
    );
    _emit();

    _ticker?.cancel();
    _ticker = Timer.periodic(const Duration(seconds: 2), (_) => _tick());

    // Transición "starting" → "live" tras un instante.
    Timer(const Duration(milliseconds: 1200), () {
      if (_session.status == StreamStatus.starting) {
        _session = _session.copyWith(status: StreamStatus.live);
        _emit();
      }
    });
  }

  @override
  Future<void> updateInfo({String? title, String? category}) async {
    _session = _session.copyWith(title: title, category: category);
    _emit();
  }

  @override
  Future<void> end() async {
    _ticker?.cancel();
    _ticker = null;
    _session = _session.copyWith(status: StreamStatus.offline);
    _emit();
  }

  void _tick() {
    if (!_session.isLive) return;
    final metrics = _session.metrics;
    _session = _session.copyWith(
      elapsed: _session.elapsed + const Duration(seconds: 2),
      metrics: metrics.copyWith(
        concurrentViewers: max(
          0,
          metrics.concurrentViewers + _random.nextInt(9) - 3,
        ),
        totalLikes: metrics.totalLikes + _random.nextInt(4),
        commentsPerMinute: max(
          0,
          metrics.commentsPerMinute + _random.nextInt(3) - 1,
        ),
        newSubscribers:
            metrics.newSubscribers + (_random.nextInt(10) == 0 ? 1 : 0),
      ),
    );
    _emit();
  }

  void _emit() {
    if (!_controller.isClosed) _controller.add(_session);
  }

  @override
  void dispose() {
    _ticker?.cancel();
    _controller.close();
  }
}
