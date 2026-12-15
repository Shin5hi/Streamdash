import 'dart:async';
import 'dart:math' as math;

final math.Random _rng = math.Random();

/// Reintenta [task] con retroceso exponencial y jitter para fallos transitorios.
///
/// Relanza el último error si se agotan los intentos o si [retryIf] devuelve
/// `false` para ese error (permitiendo reintentar solo errores transitorios,
/// como timeouts o respuestas 5xx).
Future<T> retry<T>(
  Future<T> Function() task, {
  int maxAttempts = 3,
  Duration initialDelay = const Duration(milliseconds: 300),
  double backoffFactor = 2.0,
  Duration? maxDelay,
  bool Function(Object error)? retryIf,
}) async {
  var attempt = 0;
  var delay = initialDelay;
  while (true) {
    attempt += 1;
    try {
      return await task();
    } catch (error) {
      final shouldRetry =
          attempt < maxAttempts && (retryIf == null || retryIf(error));
      if (!shouldRetry) rethrow;

      // Jitter ±10 % para evitar ráfagas de reintentos sincronizados.
      final jitterMs = (delay.inMilliseconds * 0.2 * _rng.nextDouble()).round();
      await Future<void>.delayed(
        Duration(milliseconds: delay.inMilliseconds + jitterMs),
      );
      delay = _nextDelay(delay, backoffFactor, maxDelay);
    }
  }
}

Duration _nextDelay(Duration current, double factor, Duration? maxDelay) {
  final nextMs = (current.inMilliseconds * factor).round();
  final next = Duration(milliseconds: nextMs);
  return maxDelay != null && next > maxDelay ? maxDelay : next;
}
