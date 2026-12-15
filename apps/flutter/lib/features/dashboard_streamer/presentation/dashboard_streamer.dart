import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'package:streamdash/core/constants/app_constants.dart';
import 'package:streamdash/features/dashboard_streamer/domain/entities/stream_session.dart';
import 'package:streamdash/features/dashboard_streamer/presentation/controllers/streamer_dashboard_controller.dart';

/// Panel de control del streamer — la primera de las dos únicas vistas.
///
/// Formato vertical 9:16, optimizado para gestionar un directo de
/// YouTube Shorts Live: estado LIVE, métricas, título/categoría, acciones
/// rápidas y chat.
class DashboardStreamerPage extends StatefulWidget {
  const DashboardStreamerPage({super.key});

  @override
  State<DashboardStreamerPage> createState() => _DashboardStreamerPageState();
}

class _DashboardStreamerPageState extends State<DashboardStreamerPage> {
  late final StreamerDashboardController _controller;

  final TextEditingController _titleController = TextEditingController();
  final TextEditingController _categoryController = TextEditingController();
  final TextEditingController _chatController = TextEditingController();

  final List<_ChatMessage> _chat = _seedChat();
  bool _botActive = true;

  @override
  void initState() {
    super.initState();
    _controller = StreamerDashboardController()..addListener(_onChanged);
    _titleController.text = _controller.session.title;
    _categoryController.text = _controller.session.category;
  }

  void _onChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _controller.removeListener(_onChanged);
    _controller.dispose();
    _titleController.dispose();
    _categoryController.dispose();
    _chatController.dispose();
    super.dispose();
  }

  Future<void> _toggleLive() async {
    if (_controller.isLive) {
      await _controller.end();
      _showSnack('Directo finalizado');
    } else {
      await _controller.start(
        title: _titleController.text.trim().isEmpty
            ? 'Directo en vivo'
            : _titleController.text.trim(),
        category: _categoryController.text.trim().isEmpty
            ? 'Entretenimiento'
            : _categoryController.text.trim(),
      );
      _showSnack('¡Directo iniciado!');
    }
  }

  Future<void> _saveInfo() async {
    await _controller.updateInfo(
      title: _titleController.text.trim(),
      category: _categoryController.text.trim(),
    );
    _showSnack('Información actualizada');
  }

  void _copyOverlayUrl() {
    final url = kIsWeb
        ? Uri.base.replace(fragment: '/overlay').toString()
        : 'http://<tu-ip>:<puerto>/#/overlay';
    Clipboard.setData(ClipboardData(text: url));
    _showSnack('URL del overlay copiada: $url');
  }

  void _openOverlay() {
    Navigator.of(context).pushNamed(AppConstants.overlayRoute);
  }

  void _toggleBot() {
    setState(() => _botActive = !_botActive);
    _showSnack(_botActive ? 'Bot activado' : 'Bot desactivado');
  }

  void _sendChat() {
    final text = _chatController.text.trim();
    if (text.isEmpty) return;
    setState(() => _chat.add(_ChatMessage('Tú', text)));
    _chatController.clear();
  }

  void _showSnack(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final session = _controller.session;
    return Scaffold(
      backgroundColor: AppConstants.background,
      body: SafeArea(
        child: Column(
          children: [
            _Header(session: session),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    _VideoPreview(session: session),
                    const SizedBox(height: 12),
                    _MetricsGrid(metrics: session.metrics),
                    const SizedBox(height: 12),
                    _StreamInfoEditor(
                      titleController: _titleController,
                      categoryController: _categoryController,
                      enabled: !session.isLive,
                      onSave: _saveInfo,
                    ),
                    const SizedBox(height: 12),
                    _QuickActions(
                      botActive: _botActive,
                      onOpenOverlay: _openOverlay,
                      onCopyOverlayUrl: _copyOverlayUrl,
                      onToggleBot: _toggleBot,
                    ),
                    const SizedBox(height: 12),
                    _ChatFeed(
                      messages: _chat,
                      controller: _chatController,
                      onSend: _sendChat,
                    ),
                  ],
                ),
              ),
            ),
            _LiveButton(session: session, onPressed: _toggleLive),
          ],
        ),
      ),
    );
  }
}

// ── Mensaje de chat (estado local de la vista) ───────────────────────────────

class _ChatMessage {
  final String user;
  final String text;
  const _ChatMessage(this.user, this.text);
}

List<_ChatMessage> _seedChat() => const [
      _ChatMessage('Nova', '¡Hola! 👋'),
      _ChatMessage('Kaito', '¿A qué jugamos hoy?'),
      _ChatMessage('Luna', 'Shorts en directo 🔥'),
    ];

// ── Cabecera ─────────────────────────────────────────────────────────────────

class _Header extends StatelessWidget {
  final StreamSession session;
  const _Header({required this.session});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
      decoration: const BoxDecoration(
        color: AppConstants.surface,
        border: Border(bottom: BorderSide(color: AppConstants.border)),
      ),
      child: Row(
        children: [
          Container(
            width: 30,
            height: 30,
            decoration: BoxDecoration(
              color: AppConstants.shortsRed,
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(Icons.sensors, color: Colors.white, size: 18),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  session.channelName,
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                    color: AppConstants.textPrimary,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
                Text(
                  _formatDuration(session.elapsed),
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppConstants.textSecondary,
                    fontFeatures: [FontFeature.tabularFigures()],
                  ),
                ),
              ],
            ),
          ),
          const _ShortsBadge(),
          const SizedBox(width: 8),
          if (session.isLive) const _LivePill() else const _OfflinePill(),
        ],
      ),
    );
  }
}

class _ShortsBadge extends StatelessWidget {
  const _ShortsBadge();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
      decoration: BoxDecoration(
        color: AppConstants.shortsRed,
        borderRadius: BorderRadius.circular(7),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('⚡', style: TextStyle(fontSize: 11)),
          SizedBox(width: 3),
          Text(
            'SHORTS',
            style: TextStyle(
              color: Colors.white,
              fontSize: 9,
              fontWeight: FontWeight.w800,
              letterSpacing: 0.5,
            ),
          ),
        ],
      ),
    );
  }
}

class _LivePill extends StatelessWidget {
  const _LivePill();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: AppConstants.danger,
        borderRadius: BorderRadius.circular(7),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          _Dot(),
          SizedBox(width: 4),
          Text(
            'EN DIRECTO',
            style: TextStyle(
              color: Colors.white,
              fontSize: 10,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }
}

class _OfflinePill extends StatelessWidget {
  const _OfflinePill();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: AppConstants.textSecondary.withValues(alpha: 0.18),
        borderRadius: BorderRadius.circular(7),
      ),
      child: const Text(
        'SIN CONEXIÓN',
        style: TextStyle(
          color: AppConstants.textSecondary,
          fontSize: 10,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}

class _Dot extends StatelessWidget {
  const _Dot();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 6,
      height: 6,
      decoration: const BoxDecoration(
        color: Colors.white,
        shape: BoxShape.circle,
      ),
    );
  }
}

// ── Vista previa 9:16 ────────────────────────────────────────────────────────

class _VideoPreview extends StatelessWidget {
  final StreamSession session;
  const _VideoPreview({required this.session});

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(18),
      child: AspectRatio(
        aspectRatio: AppConstants.shortsAspectRatio,
        child: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF1E1E2A), Color(0xFF0B0B11)],
            ),
          ),
          child: Stack(
            children: [
              const Center(
                child: Icon(
                  Icons.videocam_off_rounded,
                  color: AppConstants.textSecondary,
                  size: 48,
                ),
              ),
              Positioned(
                top: 12,
                left: 12,
                right: 12,
                child: Row(
                  children: [
                    if (session.isLive)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppConstants.danger,
                          borderRadius: BorderRadius.circular(7),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            _Dot(),
                            SizedBox(width: 4),
                            Text(
                              'EN DIRECTO',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ],
                        ),
                      )
                    else
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.4),
                          borderRadius: BorderRadius.circular(7),
                        ),
                        child: const Text(
                          'VISTA PREVIA 9:16',
                          style: TextStyle(
                            color: AppConstants.textSecondary,
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    const Spacer(),
                    const Icon(
                      Icons.fullscreen,
                      color: AppConstants.textSecondary,
                      size: 18,
                    ),
                  ],
                ),
              ),
              Positioned(
                bottom: 12,
                left: 12,
                right: 12,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (session.isLive)
                      Row(
                        children: [
                          const Icon(
                            Icons.visibility,
                            color: Colors.white,
                            size: 16,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            '${session.metrics.concurrentViewers} espectadores',
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    const SizedBox(height: 6),
                    Text(
                      session.title,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Métricas ─────────────────────────────────────────────────────────────────

class _MetricsGrid extends StatelessWidget {
  final StreamMetrics metrics;
  const _MetricsGrid({required this.metrics});

  @override
  Widget build(BuildContext context) {
    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 10,
      crossAxisSpacing: 10,
      childAspectRatio: 2.4,
      children: [
        _MetricCard(
          icon: Icons.visibility,
          label: 'Espectadores',
          value: '${metrics.concurrentViewers}',
        ),
        _MetricCard(
          icon: Icons.thumb_up_alt_rounded,
          label: 'Me gusta',
          value: '${metrics.totalLikes}',
        ),
        _MetricCard(
          icon: Icons.chat_bubble_rounded,
          label: 'Coment./min',
          value: '${metrics.commentsPerMinute}',
        ),
        _MetricCard(
          icon: Icons.person_add_alt_1_rounded,
          label: 'Nuevos subs',
          value: '${metrics.newSubscribers}',
        ),
      ],
    );
  }
}

class _MetricCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  const _MetricCard({
    required this.icon,
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: AppConstants.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppConstants.border),
      ),
      child: Row(
        children: [
          Icon(icon, color: AppConstants.shortsRed, size: 22),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: AppConstants.textPrimary,
                  ),
                ),
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppConstants.textSecondary,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ── Editor de información del directo ────────────────────────────────────────

class _StreamInfoEditor extends StatelessWidget {
  final TextEditingController titleController;
  final TextEditingController categoryController;
  final bool enabled;
  final VoidCallback onSave;
  const _StreamInfoEditor({
    required this.titleController,
    required this.categoryController,
    required this.enabled,
    required this.onSave,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppConstants.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppConstants.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Información del directo',
            style: TextStyle(
              fontWeight: FontWeight.w800,
              color: AppConstants.textPrimary,
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: titleController,
            enabled: enabled,
            decoration: const InputDecoration(
              labelText: 'Título',
              prefixIcon: Icon(Icons.title_rounded, size: 20),
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: categoryController,
            enabled: enabled,
            decoration: const InputDecoration(
              labelText: 'Categoría',
              prefixIcon: Icon(Icons.category_rounded, size: 20),
            ),
          ),
          const SizedBox(height: 10),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton.icon(
              onPressed: enabled ? onSave : null,
              icon: const Icon(Icons.save_rounded, size: 18),
              label: const Text('Guardar'),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Acciones rápidas ─────────────────────────────────────────────────────────

class _QuickActions extends StatelessWidget {
  final bool botActive;
  final VoidCallback onOpenOverlay;
  final VoidCallback onCopyOverlayUrl;
  final VoidCallback onToggleBot;
  const _QuickActions({
    required this.botActive,
    required this.onOpenOverlay,
    required this.onCopyOverlayUrl,
    required this.onToggleBot,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: _ActionTile(
            icon: Icons.branding_watermark_rounded,
            label: 'Overlay OBS',
            onTap: onOpenOverlay,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: _ActionTile(
            icon: Icons.link_rounded,
            label: 'Copiar URL',
            onTap: onCopyOverlayUrl,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: _ActionTile(
            icon: botActive
                ? Icons.smart_toy_rounded
                : Icons.smart_toy_outlined,
            label: botActive ? 'Bot ON' : 'Bot OFF',
            accent: botActive ? AppConstants.success : null,
            onTap: onToggleBot,
          ),
        ),
      ],
    );
  }
}

class _ActionTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final Color? accent;
  const _ActionTile({
    required this.icon,
    required this.label,
    required this.onTap,
    this.accent,
  });

  @override
  Widget build(BuildContext context) {
    final color = accent ?? AppConstants.shortsRed;
    return Material(
      color: AppConstants.surface,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppConstants.border),
          ),
          child: Column(
            children: [
              Icon(icon, color: color, size: 24),
              const SizedBox(height: 6),
              Text(
                label,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: AppConstants.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Chat ─────────────────────────────────────────────────────────────────────

class _ChatFeed extends StatelessWidget {
  final List<_ChatMessage> messages;
  final TextEditingController controller;
  final VoidCallback onSend;
  const _ChatFeed({
    required this.messages,
    required this.controller,
    required this.onSend,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppConstants.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppConstants.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Chat en vivo',
            style: TextStyle(
              fontWeight: FontWeight.w800,
              color: AppConstants.textPrimary,
            ),
          ),
          const SizedBox(height: 8),
          ConstrainedBox(
            constraints: const BoxConstraints(maxHeight: 160),
            child: ListView.separated(
              shrinkWrap: true,
              itemCount: messages.length,
              separatorBuilder: (_, __) => const SizedBox(height: 6),
              itemBuilder: (_, i) {
                final m = messages[i];
                return RichText(
                  text: TextSpan(
                    style: const TextStyle(color: AppConstants.textPrimary),
                    children: [
                      TextSpan(
                        text: '${m.user}: ',
                        style: const TextStyle(fontWeight: FontWeight.w800),
                      ),
                      TextSpan(text: m.text),
                    ],
                  ),
                );
              },
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: controller,
                  onSubmitted: (_) => onSend(),
                  decoration: const InputDecoration(
                    hintText: 'Escribe un mensaje…',
                    isDense: true,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: onSend,
                icon: const Icon(Icons.send_rounded, size: 18),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

// ── Botón principal GO LIVE / FINALIZAR ──────────────────────────────────────

class _LiveButton extends StatelessWidget {
  final StreamSession session;
  final VoidCallback onPressed;
  const _LiveButton({required this.session, required this.onPressed});

  @override
  Widget build(BuildContext context) {
    final isLive = session.isLive;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
      child: ElevatedButton.icon(
        onPressed: onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: isLive ? AppConstants.danger : AppConstants.shortsRed,
          minimumSize: const Size.fromHeight(54),
        ),
        icon: Icon(isLive ? Icons.stop_rounded : Icons.fiber_manual_record),
        label: Text(isLive ? 'FINALIZAR DIRECTO' : 'INICIAR DIRECTO'),
      ),
    );
  }
}

// ── Utilidades ───────────────────────────────────────────────────────────────

String _formatDuration(Duration d) {
  final hours = d.inHours;
  final minutes = d.inMinutes.remainder(60);
  final seconds = d.inSeconds.remainder(60);
  String two(int n) => n.toString().padLeft(2, '0');
  return '$hours:${two(minutes)}:${two(seconds)}';
}
