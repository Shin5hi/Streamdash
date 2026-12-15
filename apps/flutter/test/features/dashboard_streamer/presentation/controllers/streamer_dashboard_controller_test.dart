import 'package:flutter_test/flutter_test.dart';
import 'package:streamdash/features/dashboard_streamer/domain/entities/stream_session.dart';
import 'package:streamdash/features/dashboard_streamer/presentation/controllers/streamer_dashboard_controller.dart';

import '../../../../helpers/fake_stream_repository.dart';

void main() {
  test('el controlador refleja el estado emitido por el repositorio', () async {
    final repo = FakeStreamRepository();
    final controller = StreamerDashboardController(repository: repo);
    expect(controller.isLive, false);

    repo.emit(
      const StreamSession(status: StreamStatus.live, title: 'En vivo'),
    );
    await Future<void>.delayed(Duration.zero);
    expect(controller.isLive, true);
    expect(controller.session.title, 'En vivo');

    controller.dispose();
  });

  test('start y end delegan en el repositorio', () async {
    final repo = FakeStreamRepository();
    final controller = StreamerDashboardController(repository: repo);

    await controller.start(title: 'T', category: 'C');
    expect(repo.startCalls, 1);

    await controller.end();
    expect(repo.endCalls, 1);

    controller.dispose();
  });
}
