import '../entities/stream_session.dart';

/// Contrato de datos para leer y gestionar el directo.
abstract interface class StreamRepository {
  /// Flujo reactivo con el estado actual de la sesión.
  Stream<StreamSession> watchSession();

  /// Sesión actual (lectura síncrona).
  StreamSession get currentSession;

  Future<void> start({required String title, required String category});

  Future<void> updateInfo({String? title, String? category});

  Future<void> end();

  void dispose();
}
