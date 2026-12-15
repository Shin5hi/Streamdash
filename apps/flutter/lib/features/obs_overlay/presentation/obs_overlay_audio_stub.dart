import 'package:flutter/services.dart';

/// Reproduce el sonido de notificación del sistema (móvil/escritorio).
///
/// Es la implementación para plataformas distintas de web. En web se usa
/// `obs_overlay_audio_web.dart` mediante import condicional.
void playAlertSound() {
  SystemSound.play(SystemSoundType.alert);
}
