import '../../domain/entities/stream_alert.dart';
import '../../domain/repositories/alert_repository.dart';
import '../datasources/alert_local_data_source.dart';

/// Implementación local del repositorio de alertas.
class AlertRepositoryImpl implements AlertRepository {
  final AlertLocalDataSource dataSource;

  AlertRepositoryImpl({AlertLocalDataSource? dataSource})
      : dataSource = dataSource ?? AlertLocalDataSource();

  @override
  Stream<StreamAlert> watchAlerts() => dataSource.stream;

  @override
  void emit(StreamAlert alert) => dataSource.emit(alert);

  @override
  void dispose() => dataSource.dispose();
}
