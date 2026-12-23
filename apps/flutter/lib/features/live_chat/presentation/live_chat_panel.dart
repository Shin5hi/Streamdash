import 'package:flutter/material.dart';

import 'package:streamdash/core/constants/app_constants.dart';
import 'package:streamdash/features/live_chat/domain/entities/chat_message.dart';
import 'package:streamdash/features/live_chat/domain/entities/live_chat_state.dart';
import 'package:streamdash/features/live_chat/presentation/controllers/live_chat_controller.dart';

/// Panel del chat en vivo de YouTube (solo lectura).
///
/// Muestra mensajes reales, o un texto claro cuando todavía no hay nada que
/// mostrar (cuenta sin conectar, sin directo activo, error…). Nunca inventa
/// mensajes.
class LiveChatPanel extends StatelessWidget {
  const LiveChatPanel({super.key, required this.controller});

  final LiveChatController controller;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: controller,
      builder: (BuildContext context, Widget? _) {
        final LiveChatState state = controller.state;
        return Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppConstants.surface,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: AppConstants.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              _Title(status: state.status),
              const SizedBox(height: 8),
              _Body(state: state, onConnect: () => _connect(context)),
            ],
          ),
        );
      },
    );
  }

  Future<void> _connect(BuildContext context) async {
    final ScaffoldMessengerState messenger = ScaffoldMessenger.of(context);
    final bool ok = await controller.connect();
    if (!ok) {
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('No se pudo conectar con Google. Inténtalo de nuevo.'),
          ),
        );
    }
  }
}

class _Title extends StatelessWidget {
  const _Title({required this.status});

  final LiveChatStatus status;

  @override
  Widget build(BuildContext context) {
    final bool connected = status == LiveChatStatus.connected;
    return Row(
      children: <Widget>[
        const Text(
          'Chat en vivo',
          style: TextStyle(
            fontWeight: FontWeight.w800,
            color: AppConstants.textPrimary,
          ),
        ),
        const SizedBox(width: 8),
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: connected ? AppConstants.success : AppConstants.textSecondary,
          ),
        ),
        const Spacer(),
        const Text(
          'Solo lectura',
          style: TextStyle(fontSize: 11, color: AppConstants.textSecondary),
        ),
      ],
    );
  }
}

class _Body extends StatelessWidget {
  const _Body({required this.state, required this.onConnect});

  final LiveChatState state;
  final VoidCallback onConnect;

  @override
  Widget build(BuildContext context) {
    switch (state.status) {
      case LiveChatStatus.notConfigured:
        return const _Note(
          'El chat no está disponible en esta versión de la app: falta '
          'configurar el inicio de sesión de Google.',
        );
      case LiveChatStatus.signedOut:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            _Note(
              state.detail ??
                  'Conecta tu cuenta de Google para leer el chat de tus '
                      'directos. La app solo lee, no publica nada.',
            ),
            const SizedBox(height: 10),
            OutlinedButton.icon(
              onPressed: onConnect,
              icon: const Icon(Icons.login_rounded, size: 18),
              label: const Text('Conectar con Google'),
            ),
          ],
        );
      case LiveChatStatus.waitingForLive:
        return const _Note('Esperando un directo activo en tu canal…');
      case LiveChatStatus.ended:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            const _Note(
              'El chat terminó. Cuando empiece otro directo, se conectará '
              'solo.',
            ),
            if (state.messages.isNotEmpty) ...<Widget>[
              const SizedBox(height: 8),
              _MessageList(messages: state.messages),
            ],
          ],
        );
      case LiveChatStatus.error:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            _Note(state.detail ?? 'Algo falló. Reintentando…'),
            if (state.messages.isNotEmpty) ...<Widget>[
              const SizedBox(height: 8),
              _MessageList(messages: state.messages),
            ],
          ],
        );
      case LiveChatStatus.connected:
        if (state.messages.isEmpty) {
          return const _Note('Conectado. Aún no hay mensajes en el chat.');
        }
        return _MessageList(messages: state.messages);
    }
  }
}

class _Note extends StatelessWidget {
  const _Note(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: const TextStyle(
        color: AppConstants.textSecondary,
        fontSize: 13,
        height: 1.35,
      ),
    );
  }
}

class _MessageList extends StatelessWidget {
  const _MessageList({required this.messages});

  final List<ChatMessage> messages;

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: const BoxConstraints(maxHeight: 280),
      child: ListView.separated(
        // `reverse` deja el último mensaje abajo y la lista pegada a él.
        reverse: true,
        shrinkWrap: true,
        itemCount: messages.length,
        separatorBuilder: (BuildContext context, int index) =>
            const SizedBox(height: 6),
        itemBuilder: (BuildContext _, int index) {
          return _MessageTile(message: messages[messages.length - 1 - index]);
        },
      ),
    );
  }
}

class _MessageTile extends StatelessWidget {
  const _MessageTile({required this.message});

  final ChatMessage message;

  @override
  Widget build(BuildContext context) {
    final Color nameColor = message.isOwner
        ? AppConstants.shortsYellow
        : message.isModerator
            ? AppConstants.success
            : AppConstants.textPrimary;
    return Container(
      padding: message.isSuperChat
          ? const EdgeInsets.all(8)
          : EdgeInsets.zero,
      decoration: message.isSuperChat
          ? BoxDecoration(
              color: AppConstants.surfaceRaised,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppConstants.shortsYellow),
            )
          : null,
      child: RichText(
        text: TextSpan(
          style: const TextStyle(color: AppConstants.textPrimary),
          children: <InlineSpan>[
            if (message.isOwner) _badge('CANAL'),
            if (message.isModerator) _badge('MOD'),
            TextSpan(
              text: '${message.authorName}: ',
              style: TextStyle(fontWeight: FontWeight.w800, color: nameColor),
            ),
            if (message.isSuperChat)
              TextSpan(
                text: '${message.superChatAmount}  ',
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  color: AppConstants.shortsYellow,
                ),
              ),
            TextSpan(text: message.text),
          ],
        ),
      ),
    );
  }
}

/// Etiqueta pequeña ("CANAL", "MOD") antes del nombre del autor.
InlineSpan _badge(String label) {
  return WidgetSpan(
    alignment: PlaceholderAlignment.middle,
    child: Padding(
      padding: const EdgeInsets.only(right: 4),
      child: DecoratedBox(
        decoration: const BoxDecoration(
          color: AppConstants.surfaceRaised,
          borderRadius: BorderRadius.all(Radius.circular(4)),
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
          child: Text(
            label,
            style: const TextStyle(
              fontSize: 9,
              fontWeight: FontWeight.w800,
              color: AppConstants.textSecondary,
            ),
          ),
        ),
      ),
    ),
  );
}
