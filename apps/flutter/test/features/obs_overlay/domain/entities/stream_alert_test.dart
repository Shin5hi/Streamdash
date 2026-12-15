import 'package:flutter_test/flutter_test.dart';
import 'package:streamdash/features/obs_overlay/domain/entities/stream_alert.dart';

void main() {
  group('StreamAlert', () {
    test('demo genera una alerta válida para cada tipo', () {
      for (final type in AlertType.values) {
        final alert = StreamAlert.demo(type);
        expect(alert.type, type);
        expect(alert.title, isNotEmpty);
        expect(alert.subtitle, isNotEmpty);
        expect(alert.emoji, isNotEmpty);
      }
    });

    test('isCenter solo para superChat/superSticker/donation', () {
      expect(StreamAlert.demo(AlertType.superChat).isCenter, true);
      expect(StreamAlert.demo(AlertType.superSticker).isCenter, true);
      expect(StreamAlert.demo(AlertType.donation).isCenter, true);
      expect(StreamAlert.demo(AlertType.subscriber).isCenter, false);
      expect(StreamAlert.demo(AlertType.member).isCenter, false);
      expect(StreamAlert.demo(AlertType.pointsRedemption).isCenter, false);
    });

    test('superChat y donation llevan amount; el resto no', () {
      expect(StreamAlert.demo(AlertType.superChat).amount, isNotNull);
      expect(StreamAlert.demo(AlertType.donation).amount, isNotNull);
      expect(StreamAlert.demo(AlertType.subscriber).amount, isNull);
      expect(StreamAlert.demo(AlertType.member).amount, isNull);
    });
  });
}
