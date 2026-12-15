import 'dart:async';

import 'package:flutter/foundation.dart';

import '../../data/repositories/stream_repository_impl.dart';
import '../../domain/entities/stream_session.dart';
import '../../domain/repositories/stream_repository.dart';
import '../../domain/usecases/end_stream.dart';
import '../../domain/usecases/start_stream.dart';
import '../../domain/usecases/update_stream_info.dart';

/// Controlador de presentación del dashboard (patrón ChangeNotifier).
///
/// Orquesta los casos de uso y expone el estado a la vista. Recibe el
/// repositorio por inyección de dependencias para poder sustituirlo en tests.
class StreamerDashboardController extends ChangeNotifier {
  StreamerDashboardController({StreamRepository? repository})
      : _repository = repository ?? StreamRepositoryImpl() {
    _startStream = StartStream(_repository);
    _endStream = EndStream(_repository);
    _updateStreamInfo = UpdateStreamInfo(_repository);
    _subscription = _repository.watchSession().listen(_onSession);
  }

  final StreamRepository _repository;
  late final StartStream _startStream;
  late final EndStream _endStream;
  late final UpdateStreamInfo _updateStreamInfo;
  StreamSubscription<StreamSession>? _subscription;

  StreamSession _session = const StreamSession();
  StreamSession get session => _session;

  bool get isLive => _session.isLive;

  void _onSession(StreamSession session) {
    _session = session;
    notifyListeners();
  }

  Future<void> start({required String title, required String category}) =>
      _startStream.call(title: title, category: category);

  Future<void> end() => _endStream.call();

  Future<void> updateInfo({String? title, String? category}) =>
      _updateStreamInfo.call(title: title, category: category);

  @override
  void dispose() {
    _subscription?.cancel();
    _repository.dispose();
    super.dispose();
  }
}
