import 'dart:async';

import 'package:streamdash/features/dashboard_streamer/domain/entities/stream_session.dart';
import 'package:streamdash/features/dashboard_streamer/domain/repositories/stream_repository.dart';

/// Repositorio en memoria para tests: registra las llamadas y permite
/// emitir estados de sesión de forma controlada.
class FakeStreamRepository implements StreamRepository {
  final StreamController<StreamSession> _controller =
      StreamController<StreamSession>.broadcast();

  int startCalls = 0;
  int endCalls = 0;
  int updateCalls = 0;
  String? lastTitle;
  String? lastCategory;

  StreamSession _session = const StreamSession();

  @override
  StreamSession get currentSession => _session;

  @override
  Stream<StreamSession> watchSession() => _controller.stream;

  @override
  Future<void> start({required String title, required String category}) async {
    startCalls += 1;
    lastTitle = title;
    lastCategory = category;
  }

  @override
  Future<void> updateInfo({String? title, String? category}) async {
    updateCalls += 1;
  }

  @override
  Future<void> end() async {
    endCalls += 1;
  }

  /// Emite un estado de sesión a los suscriptores.
  void emit(StreamSession session) {
    _session = session;
    if (!_controller.isClosed) _controller.add(session);
  }

  @override
  void dispose() {
    if (!_controller.isClosed) _controller.close();
  }
}
