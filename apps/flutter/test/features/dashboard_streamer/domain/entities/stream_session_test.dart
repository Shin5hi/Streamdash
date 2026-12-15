import 'package:flutter_test/flutter_test.dart';
import 'package:streamdash/features/dashboard_streamer/domain/entities/stream_session.dart';

void main() {
  group('StreamMetrics', () {
    test('copyWith actualiza solo los campos indicados', () {
      const base = StreamMetrics(
        concurrentViewers: 1,
        totalLikes: 2,
        commentsPerMinute: 3,
        newSubscribers: 4,
      );
      final updated = base.copyWith(concurrentViewers: 10);
      expect(updated.concurrentViewers, 10);
      expect(updated.totalLikes, 2);
      expect(updated.commentsPerMinute, 3);
      expect(updated.newSubscribers, 4);
    });

    test('zero tiene todos los campos a 0', () {
      const z = StreamMetrics.zero;
      expect(z.concurrentViewers, 0);
      expect(z.totalLikes, 0);
      expect(z.commentsPerMinute, 0);
      expect(z.newSubscribers, 0);
    });
  });

  group('StreamSession', () {
    test('isLive es true solo en starting/live', () {
      expect(const StreamSession(status: StreamStatus.offline).isLive, false);
      expect(const StreamSession(status: StreamStatus.starting).isLive, true);
      expect(const StreamSession(status: StreamStatus.live).isLive, true);
      expect(const StreamSession(status: StreamStatus.ending).isLive, false);
    });

    test('copyWith preserva los campos no indicados', () {
      const base = StreamSession(title: 'T1', category: 'C1');
      final updated = base.copyWith(title: 'T2');
      expect(updated.title, 'T2');
      expect(updated.category, 'C1');
    });
  });
}
