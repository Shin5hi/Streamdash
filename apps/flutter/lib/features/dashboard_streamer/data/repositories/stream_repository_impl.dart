import '../../domain/entities/stream_session.dart';
import '../../domain/repositories/stream_repository.dart';
import '../datasources/stream_data_source.dart';
import '../datasources/stream_data_source_factory.dart';

/// Implementación del repositorio de streaming.
///
/// Depende de la abstracción [StreamDataSource], no de una clase concreta, por
/// lo que la fuente puede ser la simulada o la real de YouTube sin cambiar
/// este código. Si no se inyecta ninguna, se elige automáticamente mediante
/// [StreamDataSourceFactory] según la configuración disponible.
class StreamRepositoryImpl implements StreamRepository {
  StreamRepositoryImpl({StreamDataSource? dataSource})
    : dataSource = dataSource ?? StreamDataSourceFactory.create();

  final StreamDataSource dataSource;

  @override
  StreamSession get currentSession => dataSource.current;

  @override
  Stream<StreamSession> watchSession() => dataSource.watch();

  @override
  Future<void> start({required String title, required String category}) {
    return dataSource.start(title: title, category: category);
  }

  @override
  Future<void> updateInfo({String? title, String? category}) {
    return dataSource.updateInfo(title: title, category: category);
  }

  @override
  Future<void> end() => dataSource.end();

  @override
  void dispose() => dataSource.dispose();
}
