/// Contrato para almacenar tokens de autenticación de forma segura.
///
/// En producción debe respaldarse en `flutter_secure_storage`
/// (Keychain en iOS / Keystore en Android). Esta abstracción permite inyectar
/// la implementación segura sin tocar el resto del código.
abstract interface class TokenStore {
  Future<void> write(String key, String value);
  Future<String?> read(String key);
  Future<void> delete(String key);
}

/// Implementación en memoria, útil para desarrollo y tests.
///
/// ⚠️ NO usar en producción: los tokens quedarían en memoria sin persistir.
class MemoryTokenStore implements TokenStore {
  final Map<String, String> _values = <String, String>{};

  @override
  Future<void> write(String key, String value) async {
    _values[key] = value;
  }

  @override
  Future<String?> read(String key) async => _values[key];

  @override
  Future<void> delete(String key) async {
    _values.remove(key);
  }
}
