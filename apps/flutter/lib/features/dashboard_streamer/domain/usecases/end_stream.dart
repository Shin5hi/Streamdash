import '../repositories/stream_repository.dart';

/// Caso de uso: finalizar el directo.
class EndStream {
  final StreamRepository repository;
  const EndStream(this.repository);

  Future<void> call() => repository.end();
}
