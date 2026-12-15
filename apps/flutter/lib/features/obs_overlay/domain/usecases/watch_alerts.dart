import '../entities/stream_alert.dart';
import '../repositories/alert_repository.dart';

/// Caso de uso: observar reactivamente las alertas del directo.
class WatchAlerts {
  final AlertRepository repository;
  const WatchAlerts(this.repository);

  Stream<StreamAlert> call() => repository.watchAlerts();
}
