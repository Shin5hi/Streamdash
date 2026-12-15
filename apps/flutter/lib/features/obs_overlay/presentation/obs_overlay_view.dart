import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart' show kDebugMode;
import 'package:flutter/material.dart';

import 'package:streamdash/core/constants/app_constants.dart';
import 'package:streamdash/features/obs_overlay/domain/entities/stream_alert.dart';
import 'package:streamdash/features/obs_overlay/presentation/controllers/overlay_controller.dart';

import 'obs_overlay_audio_stub.dart'
    if (dart.library.html) 'obs_overlay_audio_web.dart';

/// Overlay para OBS Studio — la segunda de las dos únicas vistas.
///
/// - Fondo totalmente transparente (`backgroundColor: Colors.transparent`)
///   para usarse como "Fuente de Navegador" sin tapar la transmisión.
/// - Lienzo estricto 9:16 (1080×1920) para YouTube Shorts Live.
/// - Alertas animadas que aparecen en el tercio superior, suenan y se
///   ocultan solas a los 5 segundos.
class ObsOverlayView extends StatefulWidget {
  const ObsOverlayView({super.key});

  @override
  State<ObsOverlayView> createState() => _ObsOverlayViewState();
}

class _ObsOverlayViewState extends State<ObsOverlayView>
    with TickerProviderStateMixin {
  late final OverlayController _controller;

  StreamAlert? _current;
  bool _visible = false;
  Timer? _dismissTimer;

  late final AnimationController _slideController;
  late final Animation<Offset> _slideAnimation;
  late final AnimationController _popController;
  late final Animation<double> _popAnimation;
  late final AnimationController _pulseController;
  late final Animation<double> _pulseAnimation;

  final List<_FloatingEmote> _emotes = [];

  @override
  void initState() {
    super.initState();
    _controller = OverlayController()..addListener(_onControllerChanged);

    _slideController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 550),
    );
    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, -1.4),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(parent: _slideController, curve: Curves.elasticOut),
    );

    _popController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 450),
    );
    _popAnimation = CurvedAnimation(
      parent: _popController,
      curve: Curves.elasticOut,
    );

    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 800),
    )..repeat(reverse: true);
    _pulseAnimation = Tween<double>(begin: 0.96, end: 1.04).animate(
      CurvedAnimation(parent: _pulseController, curve: Curves.easeInOut),
    );
  }

  void _onControllerChanged() {
    final alert = _controller.current;
    if (alert == null) return;
    _show(alert);
  }

  /// Muestra la alerta: anima su entrada, suena y programa su cierre a 5 s.
  void _show(StreamAlert alert) {
    _dismissTimer?.cancel();
    setState(() {
      _current = alert;
      _visible = true;
    });

    playAlertSound();

    if (alert.isCenter) {
      _popController.forward(from: 0);
    } else {
      _slideController.forward(from: 0);
    }
    _launchEmotes(alert.emoji);
    _dismissTimer = Timer(const Duration(seconds: 5), () => _hide(alert));
  }

  void _hide(StreamAlert alert) {
    if (!mounted) return;
    if (alert.isCenter) {
      _popController.reverse().then((_) {
        if (mounted && _current == alert) setState(() => _visible = false);
      });
    } else {
      _slideController.reverse().then((_) {
        if (mounted && _current == alert) setState(() => _visible = false);
      });
    }
  }

  void _launchEmotes(String emoji) {
    final rng = math.Random();
    final newEmotes = List.generate(6, (i) {
      final ctrl = AnimationController(
        vsync: this,
        duration: Duration(milliseconds: 1800 + rng.nextInt(800)),
      );
      final emote = _FloatingEmote(
        emoji: emoji,
        startX: 0.1 + rng.nextDouble() * 0.8,
        controller: ctrl,
      );
      ctrl.forward().then((_) {
        if (mounted) {
          setState(() => _emotes.remove(emote));
          ctrl.dispose();
        }
      });
      return emote;
    });
    setState(() => _emotes.addAll(newEmotes));
  }

  @override
  void dispose() {
    _controller.removeListener(_onControllerChanged);
    _controller.dispose();
    _dismissTimer?.cancel();
    _slideController.dispose();
    _popController.dispose();
    _pulseController.dispose();
    for (final e in _emotes) {
      e.controller.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // Fondo totalmente transparente: vital para la Fuente de Navegador de OBS.
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Center(
        // Limita todo el diseño a una columna central 9:16 (1080×1920).
        child: AspectRatio(
          aspectRatio: AppConstants.shortsAspectRatio,
          child: LayoutBuilder(
            builder: (context, constraints) {
              final cw = constraints.maxWidth;
              final ch = constraints.maxHeight;
              return SizedBox(
                width: cw,
                height: ch,
                child: Stack(
                  children: [
                    // Borde de referencia, solo en debug.
                    if (kDebugMode)
                      Container(
                        decoration: BoxDecoration(
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.25),
                            width: 1,
                          ),
                        ),
                      ),

                    // Emojis flotantes.
                    ..._emotes.map(
                      (e) => AnimatedBuilder(
                        animation: e.controller,
                        builder: (_, __) {
                          final progress = e.controller.value;
                          final yPos = ch * (0.85 - progress * 0.75);
                          final opacity = progress < 0.8
                              ? 1.0
                              : 1.0 - ((progress - 0.8) / 0.2);
                          return Positioned(
                            left: cw * e.startX - 16,
                            top: yPos,
                            child: Opacity(
                              opacity: opacity.clamp(0.0, 1.0),
                              child: Text(
                                e.emoji,
                                style: TextStyle(fontSize: cw * 0.08),
                              ),
                            ),
                          );
                        },
                      ),
                    ),

                    // Tercio superior: suscripción, canje de puntos y miembro.
                    if (_visible && _current != null && !_current!.isCenter)
                      Positioned(
                        top: ch * 0.03,
                        left: cw * 0.04,
                        right: cw * 0.04,
                        child: SlideTransition(
                          position: _slideAnimation,
                          child: _TopAlertBanner(
                            alert: _current!,
                            pulseAnimation: _pulseAnimation,
                            canvasWidth: cw,
                          ),
                        ),
                      ),

                    // Tarjeta central (Super Chat / Sticker / Donación).
                    if (_visible && _current != null && _current!.isCenter)
                      Positioned(
                        top: ch * 0.35,
                        left: cw * 0.06,
                        right: cw * 0.06,
                        child: ScaleTransition(
                          scale: _popAnimation,
                          child: _CenterAlertCard(
                            alert: _current!,
                            canvasWidth: cw,
                          ),
                        ),
                      ),

                    // Controles de prueba, solo en debug.
                    if (kDebugMode)
                      Positioned(
                        bottom: ch * 0.03,
                        left: 0,
                        right: 0,
                        child: _TestControls(controller: _controller),
                      ),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

// ── Emoji flotante ───────────────────────────────────────────────────────────

class _FloatingEmote {
  final String emoji;
  final double startX;
  final AnimationController controller;

  _FloatingEmote({
    required this.emoji,
    required this.startX,
    required this.controller,
  });
}

// ── Color de acento por tipo de alerta ───────────────────────────────────────

Color _accentFor(AlertType type) {
  switch (type) {
    case AlertType.subscriber:
      return const Color(0xFFE91916);
    case AlertType.superChat:
      return const Color(0xFFFFD60A);
    case AlertType.superSticker:
      return const Color(0xFF4D9BFF);
    case AlertType.member:
      return const Color(0xFF7C3AED);
    case AlertType.donation:
      return const Color(0xFF10B981);
    case AlertType.pointsRedemption:
      return const Color(0xFFFF8A3D);
  }
}

// ── Banner superior (tercio superior de la pantalla) ─────────────────────────

class _TopAlertBanner extends StatelessWidget {
  final StreamAlert alert;
  final Animation<double> pulseAnimation;
  final double canvasWidth;

  const _TopAlertBanner({
    required this.alert,
    required this.pulseAnimation,
    required this.canvasWidth,
  });

  @override
  Widget build(BuildContext context) {
    final accent = _accentFor(alert.type);
    final fontSize = math.max(canvasWidth * 0.042, 11.0);
    final subtitleSize = math.max(canvasWidth * 0.032, 9.0);
    final emojiSize = math.max(canvasWidth * 0.08, 16.0);

    return ScaleTransition(
      scale: pulseAnimation,
      child: Container(
        padding: EdgeInsets.symmetric(
          horizontal: canvasWidth * 0.04,
          vertical: canvasWidth * 0.03,
        ),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              const Color(0xFF0D0D14).withValues(alpha: 0.9),
              accent.withValues(alpha: 0.18),
            ],
          ),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: accent.withValues(alpha: 0.7), width: 2),
          boxShadow: [
            BoxShadow(
              color: accent.withValues(alpha: 0.4),
              blurRadius: 20,
              spreadRadius: 2,
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: emojiSize * 1.4,
              height: emojiSize * 1.4,
              decoration: BoxDecoration(
                color: accent.withValues(alpha: 0.16),
                shape: BoxShape.circle,
                border: Border.all(
                  color: accent.withValues(alpha: 0.5),
                  width: 1.5,
                ),
              ),
              child: Center(
                child: Text(alert.emoji, style: TextStyle(fontSize: emojiSize)),
              ),
            ),
            SizedBox(width: canvasWidth * 0.03),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    alert.title,
                    style: TextStyle(
                      fontSize: fontSize,
                      fontWeight: FontWeight.w800,
                      color: Colors.white,
                      letterSpacing: 0.3,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Text(
                    alert.subtitle,
                    style: TextStyle(
                      fontSize: subtitleSize,
                      fontWeight: FontWeight.w500,
                      color: Colors.white70,
                    ),
                    overflow: TextOverflow.ellipsis,
                    maxLines: 2,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Tarjeta central ──────────────────────────────────────────────────────────

class _CenterAlertCard extends StatelessWidget {
  final StreamAlert alert;
  final double canvasWidth;

  const _CenterAlertCard({required this.alert, required this.canvasWidth});

  @override
  Widget build(BuildContext context) {
    final accent = _accentFor(alert.type);
    final emojiSize = math.max(canvasWidth * 0.14, 24.0);
    final titleSize = math.max(canvasWidth * 0.055, 13.0);
    final subtitleSize = math.max(canvasWidth * 0.04, 10.0);

    return Container(
      padding: EdgeInsets.all(canvasWidth * 0.06),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            accent.withValues(alpha: 0.86),
            accent.withValues(alpha: 0.62),
          ],
        ),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: Colors.white.withValues(alpha: 0.35),
          width: 2,
        ),
        boxShadow: [
          BoxShadow(
            color: accent.withValues(alpha: 0.6),
            blurRadius: 40,
            spreadRadius: 8,
          ),
        ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(alert.emoji, style: TextStyle(fontSize: emojiSize)),
          SizedBox(height: canvasWidth * 0.03),
          Text(
            alert.title,
            style: TextStyle(
              fontSize: titleSize,
              fontWeight: FontWeight.w900,
              color: Colors.white,
              letterSpacing: 0.5,
            ),
            textAlign: TextAlign.center,
          ),
          SizedBox(height: canvasWidth * 0.02),
          Text(
            alert.subtitle,
            style: TextStyle(
              fontSize: subtitleSize,
              fontWeight: FontWeight.w600,
              color: Colors.white.withValues(alpha: 0.9),
            ),
            textAlign: TextAlign.center,
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}

// ── Controles de prueba (solo debug) ─────────────────────────────────────────

class _TestControls extends StatelessWidget {
  final OverlayController controller;
  const _TestControls({required this.controller});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: Wrap(
        spacing: 6,
        runSpacing: 6,
        alignment: WrapAlignment.center,
        children: AlertType.values.map((type) {
          return GestureDetector(
            onTap: () => controller.fireTest(type),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.7),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.white.withValues(alpha: 0.25)),
              ),
              child: Text(
                type.name,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 10,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
