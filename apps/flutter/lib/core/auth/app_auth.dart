import 'dart:async';

import '../config/app_config.dart';
import 'google_auth_service.dart';

/// Punto único de acceso a la sesión de Google de la app.
///
/// Todas las pantallas comparten la misma sesión: el panel de métricas y el
/// chat en vivo leen el mismo token. Si no hay `GOOGLE_CLIENT_ID`
/// configurado, [service] devuelve `null` y las funciones que necesitan la
/// cuenta de Google se muestran como "no disponibles".
class AppAuth {
  AppAuth._();

  static GoogleAuthService? _service;

  /// Servicio compartido, creado (y arrancado) la primera vez que se pide.
  static GoogleAuthService? get service {
    if (AppConfig.googleClientId.isEmpty) return null;
    final GoogleAuthService? existing = _service;
    if (existing != null) return existing;
    final GoogleAuthService created =
        GoogleAuthService(clientId: AppConfig.googleClientId);
    _service = created;
    unawaited(created.init());
    return created;
  }
}
