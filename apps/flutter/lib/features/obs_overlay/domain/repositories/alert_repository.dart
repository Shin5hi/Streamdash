import '../entities/stream_alert.dart';

/// Contrato de datos para recibir alertas del directo.
abstract interface class AlertRepository {
  Stream<StreamAlert> watchAlerts();

  /// Publica una alerta (en producción vendría del backend de YouTube/Twitch).
  void emit(StreamAlert alert);

  void dispose();
}
