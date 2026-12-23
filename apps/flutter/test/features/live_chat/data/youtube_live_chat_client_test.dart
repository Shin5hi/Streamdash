import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:streamdash/features/live_chat/data/datasources/youtube_live_chat_client.dart';

const String _messagesJson = '''
{
  "nextPageToken": "NEXT",
  "pollingIntervalMillis": 6000,
  "items": [
    {
      "id": "m1",
      "snippet": {
        "type": "textMessageEvent",
        "publishedAt": "2026-12-21T10:00:00Z",
        "displayMessage": "Hola"
      },
      "authorDetails": {"displayName": "Ana", "isChatModerator": true}
    },
    {
      "id": "m2",
      "snippet": {
        "type": "superChatEvent",
        "publishedAt": "2026-12-21T10:00:05Z",
        "superChatDetails": {
          "amountDisplayString": "5,00 €",
          "userComment": "Gracias"
        }
      },
      "authorDetails": {"displayName": "Luis"}
    },
    {"id": "m3", "snippet": {"type": "messageDeletedEvent"}}
  ]
}
''';

/// Sin esta cabecera, `http.Response` codifica el texto en Latin-1 y falla con
/// símbolos como «€».
const Map<String, String> _utf8 = <String, String>{
  'content-type': 'application/json; charset=utf-8',
};

YouTubeLiveChatClient _clientWith(http.Response Function(http.Request) reply) {
  return YouTubeLiveChatClient(
    client: MockClient((http.Request r) async => reply(r)),
  );
}

void main() {
  group('fetchMessages', () {
    test('interpreta mensajes normales y Super Chats, e ignora el resto', () async {
      final YouTubeLiveChatClient client =
          _clientWith((_) => http.Response(_messagesJson, 200, headers: _utf8));

      final LiveChatPage page =
          await client.fetchMessages(liveChatId: 'c1', accessToken: 't');

      expect(page.status, LiveChatFetchStatus.ok);
      expect(page.messages.length, 2);
      expect(page.messages[0].authorName, 'Ana');
      expect(page.messages[0].text, 'Hola');
      expect(page.messages[0].isModerator, isTrue);
      expect(page.messages[0].isSuperChat, isFalse);
      expect(page.messages[1].superChatAmount, '5,00 €');
      expect(page.messages[1].text, 'Gracias');
      expect(page.nextPageToken, 'NEXT');
      expect(page.pollingInterval, const Duration(seconds: 6));
    });

    test('envía el token y la marca de página', () async {
      late http.Request seen;
      final YouTubeLiveChatClient client = _clientWith((http.Request r) {
        seen = r;
        return http.Response('{"items": []}', 200);
      });

      await client.fetchMessages(
        liveChatId: 'c1',
        accessToken: 'abc',
        pageToken: 'P2',
      );

      expect(seen.headers['Authorization'], 'Bearer abc');
      expect(seen.url.queryParameters['liveChatId'], 'c1');
      expect(seen.url.queryParameters['pageToken'], 'P2');
    });

    test('401 se clasifica como no autorizado', () async {
      final YouTubeLiveChatClient client =
          _clientWith((_) => http.Response('{}', 401));
      final LiveChatPage page =
          await client.fetchMessages(liveChatId: 'c1', accessToken: 't');
      expect(page.status, LiveChatFetchStatus.unauthorized);
    });

    test('403 liveChatEnded se clasifica como terminado', () async {
      final String body = jsonEncode(<String, Object>{
        'error': <String, Object>{
          'errors': <Object>[
            <String, String>{'reason': 'liveChatEnded'},
          ],
        },
      });
      final YouTubeLiveChatClient client =
          _clientWith((_) => http.Response(body, 403));
      final LiveChatPage page =
          await client.fetchMessages(liveChatId: 'c1', accessToken: 't');
      expect(page.status, LiveChatFetchStatus.ended);
    });

    test('403 quotaExceeded se clasifica como límite de consultas', () async {
      final String body = jsonEncode(<String, Object>{
        'error': <String, Object>{
          'errors': <Object>[
            <String, String>{'reason': 'quotaExceeded'},
          ],
        },
      });
      final YouTubeLiveChatClient client =
          _clientWith((_) => http.Response(body, 403));
      final LiveChatPage page =
          await client.fetchMessages(liveChatId: 'c1', accessToken: 't');
      expect(page.status, LiveChatFetchStatus.rateLimited);
    });

    test('un fallo de red no lanza excepción', () async {
      final YouTubeLiveChatClient client = YouTubeLiveChatClient(
        client: MockClient((http.Request r) async => throw Exception('sin red')),
      );
      final LiveChatPage page =
          await client.fetchMessages(liveChatId: 'c1', accessToken: 't');
      expect(page.status, LiveChatFetchStatus.error);
    });
  });

  group('fetchActiveLiveChatId', () {
    test('devuelve el id del chat del directo activo', () async {
      late http.Request seen;
      final YouTubeLiveChatClient client = _clientWith((http.Request r) {
        seen = r;
        return http.Response(
          '{"items":[{"snippet":{"liveChatId":"CHAT1"}}]}',
          200,
        );
      });
      final ActiveChatResult result =
          await client.fetchActiveLiveChatId(accessToken: 't');
      expect(result.status, LiveChatFetchStatus.ok);
      expect(result.liveChatId, 'CHAT1');
      expect(seen.url.queryParameters['broadcastStatus'], 'active');
    });

    test('sin directo activo devuelve ok y sin id', () async {
      final YouTubeLiveChatClient client =
          _clientWith((_) => http.Response('{"items":[]}', 200));
      final ActiveChatResult result =
          await client.fetchActiveLiveChatId(accessToken: 't');
      expect(result.status, LiveChatFetchStatus.ok);
      expect(result.liveChatId, isNull);
    });
  });
}
