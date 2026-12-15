import '../repositories/stream_repository.dart';

/// Caso de uso: actualizar título y/o categoría del directo.
class UpdateStreamInfo {
  final StreamRepository repository;
  const UpdateStreamInfo(this.repository);

  Future<void> call({String? title, String? category}) {
    return repository.updateInfo(title: title, category: category);
  }
}
