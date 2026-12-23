import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:streamdash/features/live_chat/data/datasources/youtube_live_chat_client.dart';
import 'package:streamdash/features/live_chat/data/repositories/live_chat_repository_impl.dart';
import 'package:streamdash/features/live_chat/domain/entities/live_chat_state.dart';

const String _broadcast = '{"items":[{"snippet":{"liveChatId":"CHAT1"}}]}';

String _page(List<String> ids, {String next = 'N1'}) {
  final String items = ids
      .map((String id) => '{"id":"$id","snippet":{"type":"textMessageEvent",'
          '"publishedAt":"2026-12-21T10:00:00Z","displayMessage":"msg $id"},'
          '"authorDetails":{"displayName":"U$id"}}')
      .join(',');
  return '{"nextPageToken":"$next","pollingIntervalMillis":5000,"items":[$items]}';
}

void main() {
  late List<http.Request> requests;

  LiveChatRepositoryImpl build({
    required http.Response Function(http.Request) reply,
    String? Function()? token,
    Future<void> Function()? refresh,
  }) {
    requests = <http.Request>[];
    return LiveChatRepositoryImpl(
      client: YouTubeLiveChatClient(
        client: MockClient((http.Request r) async {
          requests.add(r);
          return reply(r);
        }),
      ),
      tokenProvider: token,
      refreshToken: refresh,
    );
  }

  test('sin inicio de sesión configurado queda como no disponible', () {
    final LiveChatRepositoryImpl repo =
        build(reply: (_) => http.Response('{}', 200));
    expect(repo.current.status, LiveChatStatus.notConfigured);
  });

  test('sin token no consulta nada y pide conectar la cuenta', () async {
    final LiveChatRepositoryImpl repo = build(
      reply: (_) => http.Response('{}', 200),
      token: () => null,
    );
    final Duration wait = await repo.pollOnce();
    expect(repo.current.status, LiveChatStatus.signedOut);
    expect(requests, isEmpty);
    expect(wait, repo.signedOutInterval);
  });

  test('sin directo activo espera', () async {
    final LiveChatRepositoryImpl repo = build(
      reply: (_) => http.Response('{"items":[]}', 200),
      token: () => 'tok',
    );
    await repo.pollOnce();
    expect(repo.current.status, LiveChatStatus.waitingForLive);
  });

  test('con directo lee mensajes, no los repite y usa la marca de página', () async {
    int calls = 0;
    final LiveChatRepositoryImpl repo = build(
      reply: (http.Request r) {
        if (r.url.path.endsWith('/liveBroadcasts')) {
          return http.Response(_broadcast, 200);
        }
        calls++;
        return http.Response(
          calls == 1 ? _page(<String>['a', 'b']) : _page(<String>['b', 'c'], next: 'N2'),
          200,
        );
      },
      token: () => 'tok',
    );

    await repo.pollOnce();
    expect(repo.current.status, LiveChatStatus.connected);
    expect(repo.current.messages.map((m) => m.id), <String>['a', 'b']);

    await repo.pollOnce();
    expect(repo.current.messages.map((m) => m.id), <String>['a', 'b', 'c']);
    final http.Request second = requests.last;
    expect(second.url.queryParameters['pageToken'], 'N1');
  });

  test('conserva como máximo maxMessages', () async {
    final LiveChatRepositoryImpl repo = LiveChatRepositoryImpl(
      client: YouTubeLiveChatClient(
        client: MockClient((http.Request r) async {
          if (r.url.path.endsWith('/liveBroadcasts')) {
            return http.Response(_broadcast, 200);
          }
          return http.Response(_page(<String>['1', '2', '3', '4']), 200);
        }),
      ),
      tokenProvider: () => 'tok',
      maxMessages: 3,
    );
    await repo.pollOnce();
    expect(repo.current.messages.map((m) => m.id), <String>['2', '3', '4']);
  });

  test('si el chat terminó pasa a "terminado"', () async {
    bool ended = false;
    final LiveChatRepositoryImpl repo = build(
      reply: (http.Request r) {
        if (r.url.path.endsWith('/liveBroadcasts')) {
          return http.Response(_broadcast, 200);
        }
        if (ended) {
          return http.Response(
            '{"error":{"errors":[{"reason":"liveChatEnded"}]}}',
            403,
          );
        }
        return http.Response(_page(<String>['a']), 200);
      },
      token: () => 'tok',
    );
    await repo.pollOnce();
    ended = true;
    await repo.pollOnce();
    expect(repo.current.status, LiveChatStatus.ended);
  });

  test('con 401 intenta renovar el token y tras 3 fallos pide reconectar', () async {
    int refreshed = 0;
    final LiveChatRepositoryImpl repo = build(
      reply: (_) => http.Response('{}', 401),
      token: () => 'tok',
      refresh: () async => refreshed++,
    );
    await repo.pollOnce();
    await repo.pollOnce();
    expect(repo.current.status, isNot(LiveChatStatus.signedOut));
    await repo.pollOnce();
    expect(refreshed, 3);
    expect(repo.current.status, LiveChatStatus.signedOut);
    expect(repo.current.detail, isNotNull);
  });

  test('un fallo de red pasa a error y se puede reintentar', () async {
    final LiveChatRepositoryImpl repo = LiveChatRepositoryImpl(
      client: YouTubeLiveChatClient(
        client: MockClient((http.Request r) async => throw Exception('sin red')),
      ),
      tokenProvider: () => 'tok',
    );
    final Duration wait = await repo.pollOnce();
    expect(repo.current.status, LiveChatStatus.error);
    expect(wait, repo.errorInterval);
  });
}
