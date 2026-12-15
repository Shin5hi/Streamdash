import '../entities/stream_session.dart';
import '../repositories/stream_repository.dart';

/// Caso de uso: observar reactivamente el estado de la sesión.
class WatchStreamSession {
  final StreamRepository repository;
  const WatchStreamSession(this.repository);

  Stream<StreamSession> call() => repository.watchSession();
}
