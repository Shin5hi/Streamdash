import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:streamdash/features/dashboard_streamer/data/datasources/youtube_live_api_client.dart';
import 'package:streamdash/features/dashboard_streamer/data/datasources/youtube_live_snapshot.dart';

String _video({String? ended}) => '{"items":[{"id":"abc",'
    '"snippet":{"title":"T","channelTitle":"C","categoryId":"20"},'
    '"liveStreamingDetails":{"actualStartTime":"2026-12-21T10:00:00Z",'
    '"concurrentViewers":"12"${ended == null ? '' : ',"actualEndTime":"$ended"'}},'
    '"statistics":{"likeCount":"3"}}]}';

void main() {
  test('un vídeo con actualEndTime ya no cuenta como en directo', () {
    final YouTubeLiveSnapshot snap = YouTubeLiveSnapshot.fromJson(<String, dynamic>{
      'id': 'abc',
      'liveStreamingDetails': <String, dynamic>{
        'actualEndTime': '2026-12-21T12:00:00Z',
      },
    });
    expect(snap.isLive, isFalse);
  });

  test('recuerda el vídeo encontrado y no repite la búsqueda', () async {
    int searches = 0;
    int videos = 0;
    final YouTubeLiveApiClient client = YouTubeLiveApiClient(
      apiKey: 'k',
      channelId: 'ch',
      client: MockClient((http.Request r) async {
        if (r.url.path.endsWith('/search')) {
          searches++;
          return http.Response('{"items":[{"id":{"videoId":"abc"}}]}', 200);
        }
        videos++;
        return http.Response(_video(), 200);
      }),
    );

    expect((await client.fetchActiveLive())?.isLive, isTrue);
    expect((await client.fetchActiveLive())?.isLive, isTrue);
    expect(searches, 1);
    expect(videos, 2);
  });

  test('sin directo espera antes de volver a buscar', () async {
    int searches = 0;
    final YouTubeLiveApiClient client = YouTubeLiveApiClient(
      apiKey: 'k',
      channelId: 'ch',
      client: MockClient((http.Request r) async {
        searches++;
        return http.Response('{"items":[]}', 200);
      }),
    );

    expect(await client.fetchActiveLive(), isNull);
    expect(await client.fetchActiveLive(), isNull);
    expect(searches, 1);
  });

  test('cuando el directo termina olvida el vídeo y vuelve a buscar', () async {
    int searches = 0;
    bool ended = false;
    final YouTubeLiveApiClient client = YouTubeLiveApiClient(
      apiKey: 'k',
      channelId: 'ch',
      client: MockClient((http.Request r) async {
        if (r.url.path.endsWith('/search')) {
          searches++;
          return http.Response('{"items":[{"id":{"videoId":"abc"}}]}', 200);
        }
        return http.Response(
          _video(ended: ended ? '2026-12-21T12:00:00Z' : null),
          200,
        );
      }),
    );

    expect((await client.fetchActiveLive())?.isLive, isTrue);
    ended = true;
    expect((await client.fetchActiveLive())?.isLive, isFalse);
    await client.fetchActiveLive();
    expect(searches, 2);
  });
}
