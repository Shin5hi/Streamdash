import 'dart:async';

import '../../../../core/auth/google_auth_service.dart';
import '../../../../core/config/app_config.dart';
import 'stream_data_source.dart';
import 'stream_local_data_source.dart';
import 'stream_youtube_data_source.dart';
import 'youtube_live_api_client.dart';

/// Elige la fuente de datos del directo según la configuración disponible.
///
/// - Si hay credenciales de YouTube (`YOUTUBE_API_KEY` + canal o vídeo), usa la
///   fuente **real** ([StreamYouTubeDataSource]).
/// - En caso contrario, cae a la fuente **simulada** ([StreamLocalDataSource]).
///
/// Gracias a esto la app nunca queda inservible: sin secretos sigue mostrando
/// la demo, y con ellos muestra métricas reales sin tocar el resto del código.
class StreamDataSourceFactory {
  StreamDataSourceFactory._();

  static StreamDataSource create() {
    if (AppConfig.canUseYouTubeLive) {
      final YouTubeLiveApiClient client = YouTubeLiveApiClient(
        apiKey: AppConfig.youtubeApiKey,
        channelId: AppConfig.youtubeChannelId.isEmpty
            ? null
            : AppConfig.youtubeChannelId,
        videoId: AppConfig.youtubeVideoId.isEmpty
            ? null
            : AppConfig.youtubeVideoId,
      );

      // OAuth 2.0 opcional: si hay `GOOGLE_CLIENT_ID`, se enriquece la lectura
      // con un token Bearer (scope youtube.readonly). La API key pública basta
      // para un directo público; si el OAuth aún no tiene sesión, el sondeo
      // sigue funcionando con la key. El `init()` es "best effort" (no lanza).
      String? Function()? tokenProvider;
      if (AppConfig.googleClientId.isNotEmpty) {
        final GoogleAuthService auth = GoogleAuthService(
          clientId: AppConfig.googleClientId,
        );
        unawaited(auth.init());
        tokenProvider = () => auth.accessToken;
      }
      return StreamYouTubeDataSource(
        client: client,
        accessTokenProvider: tokenProvider,
      );
    }
    return StreamLocalDataSource();
  }
}
