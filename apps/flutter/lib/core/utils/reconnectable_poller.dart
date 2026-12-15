import 'dart:async';

/// Poller con reconexión: ejecuta [task] cada [interval]; ante un fallo
/// aumenta el intervalo (retroceso exponencial) hasta [maxInterval], y lo
/// restablece en cuanto la tarea vuelve a tener éxito.
///
/// Sirve como base para el polling del chat de YouTube: respeta el rate limit
/// (nunca llama más rápido que [interval]) y se recupera solo tras errores.
class ReconnectablePoller<T> {
  ReconnectablePoller({
    required this.task,
    this.interval = const Duration(seconds: 2),
    this.maxInterval = const Duration(seconds: 30),
    this.backoffFactor = 2.0,
  }) : _currentInterval = interval;

  final Future<T> Function() task;
  final Duration interval;
  final Duration maxInterval;
  final double backoffFactor;

  final StreamController<T> _controller = StreamController<T>.broadcast();
  Duration _currentInterval;
  Timer? _timer;
  bool _running = false;

  Stream<T> get stream => _controller.stream;

  void start() {
    if (_running) return;
    _running = true;
    _schedule();
  }

  void _schedule() {
    _timer = Timer(_currentInterval, _tick);
  }

  Future<void> _tick() async {
    try {
      final value = await task();
      _currentInterval = interval; // éxito → restablece el ritmo normal.
      if (!_controller.isClosed) _controller.add(value);
    } catch (_) {
      _currentInterval = _backoff(_currentInterval);
    } finally {
      if (_running) _schedule();
    }
  }

  Duration _backoff(Duration current) {
    final nextMs = (current.inMilliseconds * backoffFactor).round();
    final capped =
        nextMs > maxInterval.inMilliseconds ? maxInterval.inMilliseconds : nextMs;
    return Duration(milliseconds: capped);
  }

  void stop() {
    _running = false;
    _timer?.cancel();
    _timer = null;
  }

  Future<void> dispose() async {
    stop();
    await _controller.close();
  }
}
