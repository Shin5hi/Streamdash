import 'dart:convert';
import 'dart:developer' as developer;

import 'package:http/http.dart' as http;

import 'youtube_live_snapshot.dart';

/// Cliente de **solo lectura** para YouTube Data API v3.
///
/// Usa dos endpoints públicos para obtener métricas reales del directo activo:
///  - `search.list?eventType=live` → descubre el vídeo en directo del canal.
///  - `videos.list?part=liveStreamingDetails,statistics,snippet` → métricas.
///
/// Si se pasa [accessToken] (OAuth), autentica con `Bearer` y puede leer
/// también directos propios/privados; si no, usa la API key pública.
/// **Nunca lanza al resto de la app**: ante error de red o HTTP devuelve
/// `null` y registra el problema por consola en modo debug.
class YouTubeLiveApiClient {
  YouTubeLiveApiClient({
    required this.apiKey,
    this.channelId,
    this.videoId,
    http.Client? client,
  }) : _client = client ?? http.Client();

  /// Clave de la API de Data v3 (pública).
  final String apiKey;

  /// Canal a observar. Necesario para descubrir el directo automáticamente.
  final String? channelId;

  /// Si se conoce, id de vídeo concreto (evita la búsqueda por canal).
  final String? videoId;

  final http.Client _client;

  static const String _base = 'https://www.googleapis.com/youtube/v3';

  /// Solo se puede descubrir el directo activo si hay canal configurado.
  bool get canDiscover =>
      apiKey.isNotEmpty && (channelId?.isNotEmpty ?? false);

  /// Devuelve la instantánea del directo activo, o `null` si no hay directo
  /// (o si no se pudo determinar). No lanza.
  Future<YouTubeLiveSnapshot?> fetchActiveLive({String? accessToken}) async {
    final String id = (videoId?.isNotEmpty ?? false)
        ? videoId!
        : (await _discoverLiveVideoId(accessToken: accessToken)) ?? '';
    if (id.isEmpty) return null;
    return _fetchVideo(id, accessToken: accessToken);
  }

  Future<String?> _discoverLiveVideoId({String? accessToken}) async {
    if (channelId?.isNotEmpty != true) return null;
    final Uri uri = Uri.parse('$_base/search').replace(queryParameters: {
      'part': 'snippet',
      'channelId': channelId,
      'type': 'video',
      'eventType': 'live',
      'maxResults': '1',
      if (accessToken == null) 'key': apiKey,
    });

    final String? body = await _get(uri, accessToken: accessToken);
    if (body == null) return null;

    try {
      final Map<String, dynamic> json =
          jsonDecode(body) as Map<String, dynamic>;
      final List items = json['items'] is List ? json['items'] as List : const [];
      if (items.isEmpty) return null;
      final Object? first = items.first;
      if (first is! Map) return null;
      final Object? id = first['id'];
      return id is Map ? id['videoId']?.toString() : null;
    } catch (e, st) {
      _log('No se pudo interpretar search.list', e, st);
      return null;
    }
  }

  Future<YouTubeLiveSnapshot?> _fetchVideo(
    String id, {
    String? accessToken,
  }) async {
    final Uri uri = Uri.parse('$_base/videos').replace(queryParameters: {
      'part': 'liveStreamingDetails,statistics,snippet',
      'id': id,
      if (accessToken == null) 'key': apiKey,
    });

    final String? body = await _get(uri, accessToken: accessToken);
    if (body == null) return null;

    try {
      final Map<String, dynamic> json =
          jsonDecode(body) as Map<String, dynamic>;
      final List items = json['items'] is List ? json['items'] as List : const [];
      if (items.isEmpty) return null;
      final Object? first = items.first;
      if (first is! Map<String, dynamic>) return null;
      return YouTubeLiveSnapshot.fromJson(first);
    } catch (e, st) {
      _log('No se pudo interpretar videos.list', e, st);
      return null;
    }
  }

  Future<String?> _get(Uri uri, {String? accessToken}) async {
    try {
      final http.Response res = await _client.get(
        uri,
        headers: {
          if (accessToken != null) 'Authorization': 'Bearer $accessToken',
        },
      );
      if (res.statusCode == 200) return res.body;
      _log('HTTP ${res.statusCode} en ${uri.path}', null, null);
      return null;
    } catch (e, st) {
      _log('Error de red consultando ${uri.path}', e, st);
      return null;
    }
  }

  void _log(String message, Object? error, StackTrace? stackTrace) {
    developer.log(
      message,
      name: 'YouTubeLiveApiClient',
      error: error,
      stackTrace: stackTrace,
    );
  }

  void dispose() => _client.close();
}
