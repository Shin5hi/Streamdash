import 'dart:async';

import 'package:flutter/foundation.dart';

import '../../data/repositories/live_chat_repository_impl.dart';
import '../../domain/entities/live_chat_state.dart';
import '../../domain/repositories/live_chat_repository.dart';

/// Controlador de presentación del chat (patrón ChangeNotifier).
///
/// Recibe el repositorio por inyección para poder sustituirlo en las pruebas.
class LiveChatController extends ChangeNotifier {
  LiveChatController({LiveChatRepository? repository})
      : _repository = repository ?? LiveChatRepositoryImpl.create() {
    _state = _repository.current;
    _subscription = _repository.watch().listen(_onState);
    _repository.start();
  }

  final LiveChatRepository _repository;
  StreamSubscription<LiveChatState>? _subscription;
  late LiveChatState _state;

  LiveChatState get state => _state;

  void _onState(LiveChatState state) {
    _state = state;
    notifyListeners();
  }

  /// Abre la conexión con la cuenta de Google. `true` si se conectó.
  Future<bool> connect() => _repository.connectAccount();

  @override
  void dispose() {
    _subscription?.cancel();
    _repository.dispose();
    super.dispose();
  }
}
