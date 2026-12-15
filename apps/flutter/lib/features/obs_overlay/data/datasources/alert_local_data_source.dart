import 'dart:async';

import '../../domain/entities/stream_alert.dart';

/// Fuente de datos local de alertas: un stream en memoria.
/// En producción se conectaría a la API de YouTube Live (super chats,
/// suscriptores…) o a un websocket.
class AlertLocalDataSource {
  final StreamController<StreamAlert> _controller =
      StreamController<StreamAlert>.broadcast();

  Stream<StreamAlert> get stream => _controller.stream;

  void emit(StreamAlert alert) {
    if (!_controller.isClosed) _controller.add(alert);
  }

  void dispose() => _controller.close();
}
