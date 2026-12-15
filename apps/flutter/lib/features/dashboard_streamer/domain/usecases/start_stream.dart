import '../repositories/stream_repository.dart';

/// Caso de uso: iniciar el directo.
class StartStream {
  final StreamRepository repository;
  const StartStream(this.repository);

  Future<void> call({required String title, required String category}) {
    return repository.start(title: title, category: category);
  }
}
