import '../../domain/entities/stream_session.dart';

/// Contrato común de las fuentes de datos del directo.
///
/// Existe para poder intercambiar la implementación simulada
/// ([StreamLocalDataSource]) por la real de YouTube Live
/// ([StreamYouTubeDataSource]) **sin tocar** dominio ni presentación, tal y
/// como promete el README. La capa de datos solo depende de esta abstracción.
abstract interface class StreamDataSource {
  /// Sesión actual (lectura síncrona).
  StreamSession get current;

  /// Flujo reactivo con el estado de la sesión.
  Stream<StreamSession> watch();

  /// Inicia (o empieza a observar) el directo.
  Future<void> start({required String title, required String category});

  /// Actualiza título y/o categoría.
  Future<void> updateInfo({String? title, String? category});

  /// Finaliza (o deja de observar) el directo.
  Future<void> end();

  /// Libera recursos (timers, controladores, cliente HTTP…).
  void dispose();
}
