import 'dart:async';
import 'dart:developer' as developer;

import 'package:flutter/foundation.dart' show visibleForTesting;

import '../../../../core/auth/app_auth.dart';
import '../../../../core/auth/google_auth_service.dart';
import '../../domain/entities/chat_message.dart';
import '../../domain/entities/live_chat_state.dart';
import '../../domain/repositories/live_chat_repository.dart';
import '../datasources/youtube_live_chat_client.dart';

typedef AccessTokenProvider = String? Function();
typedef TokenRefresher = Future<void> Function();
typedef SignInAction = Future<bool> Function();

/// Lee el chat del directo activo de YouTube y lo expone como estados.
///
/// Reglas de comportamiento:
///  - Respeta el ritmo que pide YouTube (`pollingIntervalMillis`), acotado
///    entre [minPollInterval] y [maxPollInterval], para cuidar la cuota.
///  - Sin cuenta de Google conectada no consulta nada.
///  - Si el token caduca (unos 60 minutos) lo renueva solo.
///  - No repite mensajes y conserva como máximo [maxMessages].
///  - Nunca lanza: los fallos pasan a `LiveChatStatus.error` y se reintenta.
class LiveChatRepositoryImpl implements LiveChatRepository {
  LiveChatRepositoryImpl({
    required YouTubeLiveChatClient client,
    AccessTokenProvider? tokenProvider,
    TokenRefresher? refreshToken,
    SignInAction? signIn,
    this.maxMessages = 200,
    this.waitingInterval = const Duration(seconds: 30),
    this.signedOutInterval = const Duration(seconds: 5),
    this.minPollInterval = const Duration(seconds: 3),
    this.maxPollInterval = const Duration(seconds: 30),
    this.errorInterval = const Duration(seconds: 15),
    this.rateLimitInterval = const Duration(minutes: 2),
  })  : _client = client,
        _tokenProvider = tokenProvider,
        _refreshToken = refreshToken,
        _signIn = signIn,
        _state = LiveChatState(
          status: tokenProvider == null
              ? LiveChatStatus.notConfigured
              : LiveChatStatus.signedOut,
        );

  /// Crea el repositorio real, enlazado con la sesión de Google de la app.
  factory LiveChatRepositoryImpl.create() {
    final GoogleAuthService? auth = AppAuth.service;
    return LiveChatRepositoryImpl(
      client: YouTubeLiveChatClient(),
      tokenProvider: auth == null ? null : () => auth.accessToken,
      refreshToken: auth == null ? null : auth.refreshAccessToken,
      signIn: auth == null ? null : auth.signIn,
    );
  }

  final YouTubeLiveChatClient _client;
  final AccessTokenProvider? _tokenProvider;
  final TokenRefresher? _refreshToken;
  final SignInAction? _signIn;

  final int maxMessages;
  final Duration waitingInterval;
  final Duration signedOutInterval;
  final Duration minPollInterval;
  final Duration maxPollInterval;
  final Duration errorInterval;
  final Duration rateLimitInterval;

  final StreamController<LiveChatState> _controller =
      StreamController<LiveChatState>.broadcast();
  final List<ChatMessage> _messages = <ChatMessage>[];
  final Set<String> _seen = <String>{};

  LiveChatState _state;
  String? _liveChatId;
  String? _pageToken;
  int _authFailures = 0;
  Timer? _timer;
  bool _running = false;
  bool _polling = false;

  @override
  LiveChatState get current => _state;

  @override
  Stream<LiveChatState> watch() => _controller.stream;

  @override
  void start() {
    if (_tokenProvider == null) {
      _setState(const LiveChatState(status: LiveChatStatus.notConfigured));
      return;
    }
    if (_running) return;
    _running = true;
    _schedule(Duration.zero);
  }

  @override
  void stop() {
    _running = false;
    _timer?.cancel();
    _timer = null;
  }

  @override
  Future<bool> connectAccount() async {
    final SignInAction? action = _signIn;
    if (action == null) return false;
    final bool ok = await action();
    if (ok) {
      _authFailures = 0;
      if (_running) _schedule(Duration.zero);
    }
    return ok;
  }

  void _schedule(Duration delay) {
    _timer?.cancel();
    _timer = Timer(delay, _loop);
  }

  Future<void> _loop() async {
    if (!_running || _polling) return;
    _polling = true;
    Duration next = errorInterval;
    try {
      next = await pollOnce();
    } catch (e, st) {
      developer.log('Fallo inesperado en el chat',
          name: 'LiveChatRepository', error: e, stackTrace: st);
      _setState(_state.copyWith(
        status: LiveChatStatus.error,
        detail: 'Algo falló leyendo el chat. Reintentando…',
      ));
    } finally {
      _polling = false;
    }
    if (_running) _schedule(next);
  }

  /// Una vuelta completa: comprueba la sesión, busca el directo, lee mensajes
  /// y devuelve cuánto esperar antes de la siguiente. Es público solo para
  /// poder probarlo sin temporizadores.
  @visibleForTesting
  Future<Duration> pollOnce() async {
    final AccessTokenProvider? provider = _tokenProvider;
    if (provider == null) {
      _setState(const LiveChatState(status: LiveChatStatus.notConfigured));
      return waitingInterval;
    }

    final String? token = provider();
    if (token == null || token.isEmpty) {
      _liveChatId = null;
      _setState(_state.copyWith(
        status: LiveChatStatus.signedOut,
        clearDetail: true,
      ));
      return signedOutInterval;
    }

    if (_liveChatId == null) {
      final ActiveChatResult found =
          await _client.fetchActiveLiveChatId(accessToken: token);
      if (found.status != LiveChatFetchStatus.ok) {
        return _onFailure(found.status);
      }
      final String? id = found.liveChatId;
      if (id == null) {
        _setState(_state.copyWith(
          status: LiveChatStatus.waitingForLive,
          clearDetail: true,
        ));
        return waitingInterval;
      }
      _liveChatId = id;
      _pageToken = null;
      _messages.clear();
      _seen.clear();
    }

    final LiveChatPage page = await _client.fetchMessages(
      liveChatId: _liveChatId!,
      accessToken: token,
      pageToken: _pageToken,
    );
    if (page.status != LiveChatFetchStatus.ok) {
      return _onFailure(page.status);
    }

    _authFailures = 0;
    _pageToken = page.nextPageToken;
    _addMessages(page.messages);
    _setState(LiveChatState(
      status: LiveChatStatus.connected,
      messages: List<ChatMessage>.unmodifiable(_messages),
    ));
    return _clamp(page.pollingInterval);
  }

  Future<Duration> _onFailure(LiveChatFetchStatus status) async {
    switch (status) {
      case LiveChatFetchStatus.ok:
        return minPollInterval;
      case LiveChatFetchStatus.unauthorized:
        _authFailures++;
        await _refreshToken?.call();
        if (_authFailures >= 3) {
          _setState(_state.copyWith(
            status: LiveChatStatus.signedOut,
            detail: 'No se pudo autorizar el acceso. '
                'Vuelve a conectar tu cuenta de Google.',
          ));
          return waitingInterval;
        }
        _setState(_state.copyWith(
          status: LiveChatStatus.error,
          detail: 'Renovando el acceso a tu cuenta de Google…',
        ));
        return signedOutInterval;
      case LiveChatFetchStatus.ended:
        _liveChatId = null;
        _setState(_state.copyWith(
          status: LiveChatStatus.ended,
          clearDetail: true,
        ));
        return waitingInterval;
      case LiveChatFetchStatus.rateLimited:
        _setState(_state.copyWith(
          status: LiveChatStatus.error,
          detail: 'YouTube limitó las consultas por ahora. '
              'Se reintentará en unos minutos.',
        ));
        return rateLimitInterval;
      case LiveChatFetchStatus.error:
        _setState(_state.copyWith(
          status: LiveChatStatus.error,
          detail: 'Sin conexión con YouTube. Reintentando…',
        ));
        return errorInterval;
    }
  }

  Duration _clamp(Duration wanted) {
    if (wanted < minPollInterval) return minPollInterval;
    if (wanted > maxPollInterval) return maxPollInterval;
    return wanted;
  }

  void _addMessages(List<ChatMessage> incoming) {
    for (final ChatMessage m in incoming) {
      if (_seen.add(m.id)) _messages.add(m);
    }
    while (_messages.length > maxMessages) {
      _seen.remove(_messages.removeAt(0).id);
    }
  }

  void _setState(LiveChatState state) {
    _state = state;
    if (!_controller.isClosed) _controller.add(state);
  }

  @override
  void dispose() {
    stop();
    _client.dispose();
    _controller.close();
  }
}
