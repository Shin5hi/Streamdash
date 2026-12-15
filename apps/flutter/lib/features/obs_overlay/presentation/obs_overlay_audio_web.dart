// Implementación web del sonido usando WebAudio (package:web).
// ignore: avoid_web_libraries_in_flutter
import 'package:web/web.dart' as web;

/// Reproduce un "ping" corto de notificación (sin assets) vía WebAudio.
///
/// Es la implementación para la build web, que es la que se usa como
/// "Fuente de Navegador" (Browser Source) en OBS Studio.
void playAlertSound() {
  try {
    final ctx = web.AudioContext();
    final oscillator = ctx.createOscillator();
    final gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    final now = ctx.currentTime;

    // Dos notas ascendentes (Do5 → Sol5) con caída exponencial de volumen.
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(523.25, now);
    oscillator.frequency.setValueAtTime(783.99, now + 0.15);
    gainNode.gain.setValueAtTime(0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    oscillator.start();
    oscillator.stop(now + 0.6);
  } catch (_) {
    // AudioContext no disponible (autoplay bloqueado): se omite el sonido.
  }
}
