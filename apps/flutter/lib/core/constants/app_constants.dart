import 'package:flutter/material.dart';

/// Constantes globales de Streamdash, optimizadas para YouTube Shorts Live.
class AppConstants {
  AppConstants._();

  static const String appName = 'Streamdash';

  /// Las únicas dos vistas de la aplicación.
  static const String dashboardRoute = '/';
  static const String overlayRoute = '/overlay';

  /// Resolución nativa de YouTube Shorts: 1080×1920 (relación 9:16).
  static const double shortsAspectRatio = 9 / 16;
  static const Size shortsCanvas = Size(1080, 1920);

  // ── Paleta (inspirada en YouTube) ────────────────────────────────────────
  static const Color shortsRed = Color(0xFFFF0000);
  static const Color shortsYellow = Color(0xFFFFD60A);
  static const Color background = Color(0xFF0D0D14);
  static const Color surface = Color(0xFF16161F);
  static const Color surfaceRaised = Color(0xFF1F1F2B);
  static const Color border = Color(0x1FFFFFFF);
  static const Color textPrimary = Color(0xFFF2F3F5);
  static const Color textSecondary = Color(0xFF9AA0A6);
  static const Color success = Color(0xFF2BA640);
  static const Color danger = Color(0xFFE91916);
}
