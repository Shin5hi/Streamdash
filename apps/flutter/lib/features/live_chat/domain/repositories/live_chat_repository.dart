import '../entities/live_chat_state.dart';

/// Contrato del chat en vivo. La interfaz solo conoce esto, no a YouTube.
abstract class LiveChatRepository {
  /// Último estado conocido.
  LiveChatState get current;

  /// Cambios de estado (mensajes nuevos, conexión, errores…).
  Stream<LiveChatState> watch();

  /// Empieza a leer el chat. Si ya está leyendo, no hace nada.
  void start();

  /// Deja de leer el chat.
  void stop();

  /// Pide a la persona que conecte su cuenta de Google. Devuelve `true` si lo
  /// consiguió.
  Future<bool> connectAccount();

  void dispose();
}
