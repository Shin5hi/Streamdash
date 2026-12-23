import 'dart:convert';
import 'dart:developer' as developer;

import 'package:http/http.dart' as http;

import '../../domain/entities/chat_message.dart';

/// Resultado de una consulta a YouTube.
enum LiveChatFetchStatus {
  ok,

  /// El directo o su chat terminaron (o ya no existen).
  ended,

  /// El token de Google no sirve (caducó o falta el permiso).
  unauthorized,

  /// YouTube limitó las consultas o se agotó la cuota diaria.
  rateLimited,

  /// Fallo de red u otro error.
  error,
}

/// Una "página" de mensajes del chat.
class LiveChatPage {
  const LiveChatPage({
    required this.status,
    this.messages = const <ChatMessage>[],
    this.nextPageToken,
    this.pollingInterval = const Duration(seconds: 5),
  });

  final LiveChatFetchStatus status;
  final List<ChatMessage> messages;

  /// Marca para pedir solo los mensajes posteriores en la siguiente consulta.
  final String? nextPageToken;

  /// Cada cuánto pide YouTube que se consulte.
  final Duration pollingInterval;
}

/// Resultado de buscar el chat del directo activo.
class ActiveChatResult {
  const ActiveChatResult({required this.status, this.liveChatId});

  final LiveChatFetchStatus status;

  /// Identificador del chat; `null` si no hay ningún directo activo.
  final String? liveChatId;
}

/// Cliente de **solo lectura** del chat en vivo de YouTube (Data API v3).
///
/// Usa dos endpoints, ambos con el token OAuth de la persona
/// (permiso `youtube.readonly`):
///  - `liveBroadcasts.list?broadcastStatus=active` → directo activo y su chat
///    (cuesta 1 unidad de cuota).
///  - `liveChat/messages` → mensajes del chat.
///
/// Nunca lanza: ante cualquier fallo devuelve un estado en lugar de una
/// excepción.
class YouTubeLiveChatClient {
  YouTubeLiveChatClient({http.Client? client})
      : _client = client ?? http.Client();

  final http.Client _client;

  static const String _base = 'https://www.googleapis.com/youtube/v3';

  /// Busca el directo activo del canal de la persona y devuelve el id de su
  /// chat.
  Future<ActiveChatResult> fetchActiveLiveChatId({
    required String accessToken,
  }) async {
    final Uri uri = Uri.parse('$_base/liveBroadcasts').replace(
      queryParameters: <String, String>{
        'part': 'snippet',
        'broadcastStatus': 'active',
        'maxResults': '1',
      },
    );
    final http.Response? res = await _get(uri, accessToken);
    if (res == null) {
      return const ActiveChatResult(status: LiveChatFetchStatus.error);
    }
    if (res.statusCode != 200) {
      return ActiveChatResult(status: _classify(res));
    }
    try {
      final Object? json = jsonDecode(res.body);
      final Object? items = json is Map ? json['items'] : null;
      if (items is! List || items.isEmpty) {
        return const ActiveChatResult(status: LiveChatFetchStatus.ok);
      }
      final Object? first = items.first;
      final Object? snippet = first is Map ? first['snippet'] : null;
      final String? chatId =
          snippet is Map ? snippet['liveChatId']?.toString() : null;
      return ActiveChatResult(
        status: LiveChatFetchStatus.ok,
        liveChatId: (chatId == null || chatId.isEmpty) ? null : chatId,
      );
    } catch (e, st) {
      _log('No se pudo interpretar liveBroadcasts.list', e, st);
      return const ActiveChatResult(status: LiveChatFetchStatus.error);
    }
  }

  /// Lee mensajes del chat. Con [pageToken] solo trae los posteriores a la
  /// consulta anterior.
  Future<LiveChatPage> fetchMessages({
    required String liveChatId,
    required String accessToken,
    String? pageToken,
  }) async {
    final Uri uri = Uri.parse('$_base/liveChat/messages').replace(
      queryParameters: <String, String>{
        'liveChatId': liveChatId,
        'part': 'snippet,authorDetails',
        'maxResults': '200',
        if (pageToken != null && pageToken.isNotEmpty) 'pageToken': pageToken,
      },
    );
    final http.Response? res = await _get(uri, accessToken);
    if (res == null) {
      return const LiveChatPage(status: LiveChatFetchStatus.error);
    }
    if (res.statusCode != 200) {
      return LiveChatPage(status: _classify(res));
    }
    try {
      final Object? json = jsonDecode(res.body);
      if (json is! Map) {
        return const LiveChatPage(status: LiveChatFetchStatus.error);
      }
      final Object? items = json['items'];
      final List<ChatMessage> messages = <ChatMessage>[];
      if (items is List) {
        for (final Object? raw in items) {
          final ChatMessage? message = _parseMessage(raw);
          if (message != null) messages.add(message);
        }
      }
      final Object? rawInterval = json['pollingIntervalMillis'];
      final int millis = rawInterval is int
          ? rawInterval
          : int.tryParse('${rawInterval ?? ''}') ?? 5000;
      return LiveChatPage(
        status: LiveChatFetchStatus.ok,
        messages: messages,
        nextPageToken: json['nextPageToken']?.toString(),
        pollingInterval: Duration(milliseconds: millis),
      );
    } catch (e, st) {
      _log('No se pudo interpretar liveChat/messages', e, st);
      return const LiveChatPage(status: LiveChatFetchStatus.error);
    }
  }

  ChatMessage? _parseMessage(Object? raw) {
    if (raw is! Map) return null;
    final Object? snippet = raw['snippet'];
    if (snippet is! Map) return null;

    final String id = (raw['id'] ?? '').toString();
    if (id.isEmpty) return null;

    final String type = (snippet['type'] ?? '').toString();
    String text = '';
    String? amount;
    if (type == 'textMessageEvent') {
      text = (snippet['displayMessage'] ?? '').toString();
    } else if (type == 'superChatEvent') {
      final Object? details = snippet['superChatDetails'];
      if (details is Map) {
        amount = details['amountDisplayString']?.toString();
        text = (details['userComment'] ?? '').toString();
      }
    } else if (type == 'superStickerEvent') {
      final Object? details = snippet['superStickerDetails'];
      if (details is Map) {
        amount = details['amountDisplayString']?.toString();
      }
    } else {
      // Borrados, bloqueos, nuevos miembros…: no son mensajes para mostrar.
      return null;
    }
    if (text.isEmpty && amount == null) return null;

    final Object? author = raw['authorDetails'];
    final Map<Object?, Object?> a =
        author is Map ? author : const <Object?, Object?>{};
    final Object? rawTime = snippet['publishedAt'];

    return ChatMessage(
      id: id,
      authorName: (a['displayName'] ?? 'Anónimo').toString(),
      text: text,
      publishedAt:
          (rawTime is String ? DateTime.tryParse(rawTime) : null) ??
              DateTime.now(),
      isOwner: a['isChatOwner'] == true,
      isModerator: a['isChatModerator'] == true,
      isMember: a['isChatSponsor'] == true,
      superChatAmount: amount,
    );
  }

  Future<http.Response?> _get(Uri uri, String accessToken) async {
    try {
      return await _client.get(
        uri,
        headers: <String, String>{'Authorization': 'Bearer $accessToken'},
      );
    } catch (e, st) {
      _log('Error de red consultando ${uri.path}', e, st);
      return null;
    }
  }

  LiveChatFetchStatus _classify(http.Response res) {
    _log('HTTP ${res.statusCode} en la API del chat', null, null);
    if (res.statusCode == 401) return LiveChatFetchStatus.unauthorized;
    if (res.statusCode == 404) return LiveChatFetchStatus.ended;
    if (res.statusCode == 403) {
      return switch (_errorReason(res.body)) {
        'liveChatEnded' ||
        'liveChatDisabled' ||
        'liveChatNotFound' =>
          LiveChatFetchStatus.ended,
        'rateLimitExceeded' ||
        'userRateLimitExceeded' ||
        'quotaExceeded' ||
        'dailyLimitExceeded' =>
          LiveChatFetchStatus.rateLimited,
        _ => LiveChatFetchStatus.unauthorized,
      };
    }
    return LiveChatFetchStatus.error;
  }

  String? _errorReason(String body) {
    try {
      final Object? json = jsonDecode(body);
      final Object? error = json is Map ? json['error'] : null;
      final Object? errors = error is Map ? error['errors'] : null;
      if (errors is List && errors.isNotEmpty) {
        final Object? first = errors.first;
        if (first is Map) return first['reason']?.toString();
      }
    } catch (_) {
      // Cuerpo que no es JSON: se trata como un error cualquiera.
    }
    return null;
  }

  void _log(String message, Object? error, StackTrace? stackTrace) {
    developer.log(
      message,
      name: 'YouTubeLiveChatClient',
      error: error,
      stackTrace: stackTrace,
    );
  }

  void dispose() => _client.close();
}
