import 'dart:math' as math;

/// Tipos de alerta soportados por el overlay de OBS.
enum AlertType {
  subscriber,
  superChat,
  superSticker,
  member,
  donation,
  pointsRedemption,
}

/// Alerta de streaming (entidad pura de Dart, sin dependencias de Flutter).
class StreamAlert {
  final AlertType type;
  final String title;
  final String subtitle;
  final String emoji;

  /// Importe en USD para Super Chat / Donaciones.
  final double? amount;

  const StreamAlert({
    required this.type,
    required this.title,
    required this.subtitle,
    required this.emoji,
    this.amount,
  });

  /// `true` cuando la alerta merece protagonismo centrado en pantalla.
  bool get isCenter =>
      type == AlertType.superChat ||
      type == AlertType.superSticker ||
      type == AlertType.donation;

  /// Genera una alerta de demostración con datos coherentes.
  factory StreamAlert.demo(AlertType type) {
    final user = _pickUser();
    switch (type) {
      case AlertType.subscriber:
        return StreamAlert(
          type: type,
          title: user,
          subtitle: 'se ha suscrito al canal',
          emoji: '🎉',
        );
      case AlertType.superChat:
        final amount = _pickAmount();
        return StreamAlert(
          type: type,
          title: 'Super Chat · $user',
          subtitle: '${_money(amount)} — ¡gracias!',
          emoji: '💬',
          amount: amount,
        );
      case AlertType.superSticker:
        return StreamAlert(
          type: type,
          title: 'Super Sticker · $user',
          subtitle: 'ha enviado un sticker',
          emoji: '🌟',
        );
      case AlertType.member:
        return StreamAlert(
          type: type,
          title: user,
          subtitle: 'se ha unido como miembro',
          emoji: '💎',
        );
      case AlertType.donation:
        final amount = _pickAmount();
        return StreamAlert(
          type: type,
          title: 'Donación · $user',
          subtitle: '${_money(amount)} — ¡gracias!',
          emoji: '❤️',
          amount: amount,
        );
      case AlertType.pointsRedemption:
        return StreamAlert(
          type: type,
          title: 'Canje de puntos · $user',
          subtitle: 'ha canjeado 500 puntos del canal',
          emoji: '🎁',
        );
    }
  }

  static final math.Random _rng = math.Random();

  static String _pickUser() {
    const users = ['Nova', 'Kaito', 'Luna', 'Riku', 'Aiko', 'Yuki', 'Sora'];
    return users[_rng.nextInt(users.length)];
  }

  static double _pickAmount() {
    const amounts = [2.0, 5.0, 10.0, 20.0, 50.0];
    return amounts[_rng.nextInt(amounts.length)];
  }

  static String _money(double value) =>
      '\$${value.toStringAsFixed(value % 1 == 0 ? 0 : 2)}';
}
