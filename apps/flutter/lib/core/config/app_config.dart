/// Configuración de la aplicación.
///
/// Los secretos se leen desde variables de compilación (`--dart-define`) y
/// **nunca** se guardan en el repositorio. Ejemplo de uso:
///
/// ```
/// flutter run --dart-define=YOUTUBE_API_KEY=xxx \
///             --dart-define=GOOGLE_CLIENT_ID=yyy
/// ```
///
/// Consulta `README.md` → "Secretos" para ver de dónde obtener cada valor.
class AppConfig {
  AppConfig._();

  static const String _youtubeApiKey = String.fromEnvironment('YOUTUBE_API_KEY');
  static const String _googleClientId = String.fromEnvironment('GOOGLE_CLIENT_ID');
  static const String _youtubeChannelId =
      String.fromEnvironment('YOUTUBE_CHANNEL_ID');
  static const String _youtubeVideoId =
      String.fromEnvironment('YOUTUBE_VIDEO_ID');

  /// Clave de la API de YouTube Data v3 (secreto).
  static String get youtubeApiKey => _youtubeApiKey;

  /// Client ID de OAuth 2.0 de Google (secreto).
  static String get googleClientId => _googleClientId;

  /// ID del canal de YouTube (configurable, no secreto).
  static String get youtubeChannelId => _youtubeChannelId;

  /// ID de vídeo concreto a observar (opcional; evita buscar por canal).
  static String get youtubeVideoId => _youtubeVideoId;

  /// Indica si hay credenciales de OAuth completas (API key + client ID).
  static bool get hasYoutubeCredentials =>
      _youtubeApiKey.isNotEmpty && _googleClientId.isNotEmpty;

  /// Indica si se puede leer datos **reales** de YouTube Live con API key.
  ///
  /// Solo exige la API key y un destino observable (canal o vídeo). El OAuth es
  /// opcional: sin él se lee con la key pública.
  static bool get canUseYouTubeLive =>
      _youtubeApiKey.isNotEmpty &&
      (_youtubeChannelId.isNotEmpty || _youtubeVideoId.isNotEmpty);
}
