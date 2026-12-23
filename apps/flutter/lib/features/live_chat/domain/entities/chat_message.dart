/// Un mensaje del chat en vivo de YouTube.
///
/// Modelo puro (sin Flutter): lo construye la capa de datos a partir de la
/// respuesta de `liveChat/messages` y lo consume la interfaz.
class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.authorName,
    required this.text,
    required this.publishedAt,
    this.isOwner = false,
    this.isModerator = false,
    this.isMember = false,
    this.superChatAmount,
  });

  final String id;
  final String authorName;
  final String text;
  final DateTime publishedAt;

  /// El autor es el dueño del canal.
  final bool isOwner;

  /// El autor es moderador del chat.
  final bool isModerator;

  /// El autor es miembro de pago del canal.
  final bool isMember;

  /// Importe con formato (por ejemplo "5,00 €") si es un Super Chat o un
  /// Super Sticker; `null` en un mensaje normal.
  final String? superChatAmount;

  bool get isSuperChat => superChatAmount != null;
}
