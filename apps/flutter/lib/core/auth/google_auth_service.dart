import 'dart:async';
import 'dart:developer' as developer;

import 'package:google_sign_in/google_sign_in.dart';

/// Scope de solo lectura sobre la cuenta de YouTube/Google.
const String _youtubeReadonlyScope =
    'https://www.googleapis.com/auth/youtube.readonly';

/// Servicio OAuth 2.0 **opcional** para enriquecer las lecturas de YouTube con
/// un token Bearer (scope `youtube.readonly`).
///
/// Implementa la API de `google_sign_in` 7.x: singleton [GoogleSignIn.instance],
/// inicialización asíncrona con `initialize()` y eventos de autenticación.
///
/// Si no se configura `GOOGLE_CLIENT_ID`, la app sigue funcionando con la API
/// key pública y este servicio simplemente no se instancia. Se mantiene aislado
/// en su propio archivo para que un cambio de versión del plugin se ajuste en
/// un único sitio.
///
/// Uso mínimo (sin forzar UI; recupera la sesión previa si existe):
/// ```dart
/// final auth = GoogleAuthService(clientId: '…apps.googleusercontent.com');
/// unawaited(auth.init());
/// final token = auth.accessToken; // null si no hay sesión/autorización
/// ```
class GoogleAuthService {
  GoogleAuthService({required this.clientId})
      : _google = GoogleSignIn.instance;

  /// Client ID web de OAuth 2.0 (secreto).
  final String clientId;

  final GoogleSignIn _google;

  String? _accessToken;
  GoogleSignInAccount? _currentUser;
  StreamSubscription<GoogleSignInAuthenticationEvent>? _eventsSub;

  /// Token de acceso actual, o `null` si no hay sesión/autorización vigente.
  String? get accessToken => _accessToken;

  /// `true` si hay un token de acceso disponible.
  bool get isSignedIn => _accessToken != null;

  /// Inicializa el plugin y se suscribe a los eventos de autenticación.
  ///
  /// Seguidamente intenta una autenticación ligera (sin UI) para reutilizar
  /// una sesión previa. No lanza: ante error lo registra y deja `accessToken`
  /// en `null`, de modo que la app continúe con la API key pública.
  Future<void> init({String? serverClientId}) async {
    try {
      await _google.initialize(
        clientId: clientId,
        serverClientId: serverClientId,
      );
      _eventsSub = _google.authenticationEvents.listen(
        _onEvent,
        onError: _onError,
      );
      await _google.attemptLightweightAuthentication();
    } catch (e, st) {
      _log('init falló', e, st);
    }
  }

  /// Abre el flujo de inicio de sesión interactivo (requiere pulsar un botón
  /// en la UI en plataformas donde la autorización necesita interacción).
  ///
  /// Pide también el permiso de lectura de YouTube: si Google aún no lo tiene
  /// concedido, muestra la pantalla de consentimiento.
  Future<bool> signIn() async {
    try {
      if (!_google.supportsAuthenticate()) {
        _log('authenticate() no soportado en esta plataforma', null, null);
        return false;
      }
      _currentUser = await _google.authenticate(
        scopeHint: const <String>[_youtubeReadonlyScope],
      );
      await _refreshToken(interactive: true);
      return _accessToken != null;
    } catch (e, st) {
      _log('signIn falló', e, st);
      return false;
    }
  }

  /// Renueva el token de acceso sin mostrar pantallas. Los tokens de Google
  /// caducan en torno a una hora, así que quien lea datos durante un directo
  /// largo debe llamar a esto cuando YouTube responda "no autorizado".
  Future<void> refreshAccessToken() => _refreshToken();

  Future<void> signOut() async {
    _accessToken = null;
    await _google.signOut();
  }

  void _onEvent(GoogleSignInAuthenticationEvent event) {
    switch (event) {
      case GoogleSignInAuthenticationEventSignIn():
        _currentUser = event.user;
        unawaited(_refreshToken());
      case GoogleSignInAuthenticationEventSignOut():
        _currentUser = null;
        _accessToken = null;
    }
  }

  /// Solicita (o reutiliza) la autorización para el scope de lectura y guarda
  /// el token resultante. Con [interactive] puede mostrar la pantalla de
  /// consentimiento de Google si todavía no se concedió el permiso.
  Future<void> _refreshToken({bool interactive = false}) async {
    try {
      final GoogleSignInAccount? user = _currentUser ??
          await _google.attemptLightweightAuthentication();
      if (user == null) return;
      _currentUser = user;
      final GoogleSignInAuthorizationClient client = user.authorizationClient;
      GoogleSignInClientAuthorization? authorization =
          await client.authorizationForScopes(
        const <String>[_youtubeReadonlyScope],
      );
      if (authorization == null && interactive) {
        authorization = await client.authorizeScopes(
          const <String>[_youtubeReadonlyScope],
        );
      }
      _accessToken = authorization?.accessToken;
    } catch (e, st) {
      _log('_refreshToken falló', e, st);
    }
  }

  void _onError(Object error) =>
      _log('error en authenticationEvents', error, null);

  /// Libera la suscripción a eventos.
  void dispose() {
    _eventsSub?.cancel();
    _eventsSub = null;
    _accessToken = null;
  }

  void _log(String message, Object? error, StackTrace? stackTrace) {
    developer.log(
      message,
      name: 'GoogleAuthService',
      error: error,
      stackTrace: stackTrace,
    );
  }
}
