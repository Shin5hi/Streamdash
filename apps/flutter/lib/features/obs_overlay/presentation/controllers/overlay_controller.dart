import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';

import '../../data/repositories/alert_repository_impl.dart';
import '../../domain/entities/stream_alert.dart';
import '../../domain/repositories/alert_repository.dart';

/// Controlador de presentación del overlay (ChangeNotifier).
///
/// Escucha las alertas del repositorio y las expone a la vista, que se
/// encarga de las animaciones. En modo debug genera un feed de demostración.
class OverlayController extends ChangeNotifier {
  OverlayController({AlertRepository? repository})
      : _repository = repository ?? AlertRepositoryImpl() {
    _subscription = _repository.watchAlerts().listen(_onAlert);
    if (kDebugMode) _startDemoFeed();
  }

  final AlertRepository _repository;
  StreamSubscription<StreamAlert>? _subscription;
  Timer? _demoTimer;

  StreamAlert? _current;
  StreamAlert? get current => _current;

  void _onAlert(StreamAlert alert) {
    _current = alert;
    notifyListeners();
  }

  /// Dispara una alerta concreta (controles de prueba del overlay).
  void fireTest(AlertType type) => _repository.emit(StreamAlert.demo(type));

  void clear() {
    _current = null;
    notifyListeners();
  }

  void _startDemoFeed() {
    _demoTimer = Timer.periodic(const Duration(seconds: 7), (_) {
      final types = AlertType.values;
      _repository.emit(StreamAlert.demo(types[math.Random().nextInt(types.length)]));
    });
  }

  @override
  void dispose() {
    _demoTimer?.cancel();
    _subscription?.cancel();
    _repository.dispose();
    super.dispose();
  }
}
