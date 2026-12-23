import 'chat_message.dart';

/// En qué punto está la conexión con el chat.
enum LiveChatStatus {
  /// Esta versión de la app no tiene configurado el inicio de sesión de Google.
  notConfigured,

  /// Falta que la persona conecte su cuenta de Google.
  signedOut,

  /// Cuenta conectada, pero no hay ningún directo activo en el canal.
  waitingForLive,

  /// Leyendo el chat de un directo activo.
  connected,

  /// El chat del directo terminó.
  ended,

  /// Algo falló (sin conexión, límite de consultas…). Se reintenta solo.
  error,
}

/// Estado completo del chat que la interfaz dibuja.
class LiveChatState {
  const LiveChatState({
    this.status = LiveChatStatus.signedOut,
    this.messages = const <ChatMessage>[],
    this.detail,
  });

  final LiveChatStatus status;

  /// Mensajes en orden cronológico (el más reciente al final).
  final List<ChatMessage> messages;

  /// Explicación breve para mostrar a la persona (por ejemplo un error).
  final String? detail;

  LiveChatState copyWith({
    LiveChatStatus? status,
    List<ChatMessage>? messages,
    String? detail,
    bool clearDetail = false,
  }) {
    return LiveChatState(
      status: status ?? this.status,
      messages: messages ?? this.messages,
      detail: clearDetail ? null : (detail ?? this.detail),
    );
  }
}
