/// Caché en memoria con TTL (Time-To-Live).
///
/// Útil para cachear respuestas de la API (por ejemplo, datos del canal) y
/// no consumir cuota de YouTube en cada lectura.
class MemoryCache<K, V> {
  MemoryCache({this.defaultTtl = const Duration(minutes: 5)});

  final Duration defaultTtl;
  final Map<K, _Entry<V>> _entries = <K, _Entry<V>>{};

  /// Devuelve el valor si existe y no ha expirado; si expiró, lo elimina.
  V? get(K key) {
    final entry = _entries[key];
    if (entry == null) return null;
    if (entry.expiresAt.isBefore(DateTime.now())) {
      _entries.remove(key);
      return null;
    }
    return entry.value;
  }

  void put(K key, V value, {Duration? ttl}) {
    _entries[key] = _Entry<V>(value, DateTime.now().add(ttl ?? defaultTtl));
  }

  void clear() => _entries.clear();

  int get length => _entries.length;
}

class _Entry<V> {
  _Entry(this.value, this.expiresAt);

  final V value;
  final DateTime expiresAt;
}
