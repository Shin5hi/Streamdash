import 'package:flutter_test/flutter_test.dart';
import 'package:streamdash/core/utils/memory_cache.dart';
import 'package:streamdash/core/utils/reconnectable_poller.dart';
import 'package:streamdash/core/utils/retry.dart';

void main() {
  group('retry', () {
    test('devuelve el valor al primer intento si no falla', () async {
      var calls = 0;
      final result = await retry<int>(() async {
        calls++;
        return 42;
      });
      expect(result, 42);
      expect(calls, 1);
    });

    test('reintenta hasta tener éxito', () async {
      var calls = 0;
      final result = await retry<int>(
        () async {
          calls++;
          if (calls < 3) throw Exception('transitorio');
          return 7;
        },
        initialDelay: Duration.zero,
      );
      expect(result, 7);
      expect(calls, 3);
    });

    test('relanza el error al agotar los intentos', () async {
      var calls = 0;
      await expectLater(
        retry<int>(
          () async {
            calls++;
            throw Exception('siempre falla');
          },
          maxAttempts: 2,
          initialDelay: Duration.zero,
        ),
        throwsException,
      );
      expect(calls, 2);
    });
  });

  group('ReconnectablePoller', () {
    test('emite resultados del task y se puede detener', () async {
      var calls = 0;
      final poller = ReconnectablePoller<int>(
        task: () async => ++calls,
        interval: const Duration(milliseconds: 10),
      );
      final received = <int>[];
      final sub = poller.stream.listen(received.add);
      poller.start();
      await Future<void>.delayed(const Duration(milliseconds: 45));
      poller.stop();
      await sub.cancel();
      await poller.dispose();
      expect(received, isNotEmpty);
      expect(calls, greaterThanOrEqualTo(2));
    });

    test('no emite mientras falla y se recupera al volver a funcionar', () async {
      var failing = true;
      final poller = ReconnectablePoller<int>(
        task: () async {
          if (failing) throw Exception('fallo transitorio');
          return 1;
        },
        interval: const Duration(milliseconds: 10),
        maxInterval: const Duration(milliseconds: 20),
      );
      final received = <int>[];
      final sub = poller.stream.listen(received.add);
      poller.start();

      await Future<void>.delayed(const Duration(milliseconds: 30));
      expect(received, isEmpty);

      failing = false;
      await Future<void>.delayed(const Duration(milliseconds: 50));
      poller.stop();
      await sub.cancel();
      await poller.dispose();
      expect(received, isNotEmpty);
    });
  });

  group('MemoryCache', () {
    test('devuelve el valor y null al expirar', () async {
      final cache = MemoryCache<String, int>();
      expect(cache.get('a'), isNull);
      cache.put('a', 1, ttl: const Duration(milliseconds: 20));
      expect(cache.get('a'), 1);
      await Future<void>.delayed(const Duration(milliseconds: 40));
      expect(cache.get('a'), isNull);
    });

    test('clear vacía la caché', () {
      final cache = MemoryCache<String, int>();
      cache.put('a', 1);
      expect(cache.length, 1);
      cache.clear();
      expect(cache.length, 0);
    });
  });
}
