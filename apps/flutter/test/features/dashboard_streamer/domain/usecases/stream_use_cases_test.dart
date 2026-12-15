import 'package:flutter_test/flutter_test.dart';
import 'package:streamdash/features/dashboard_streamer/domain/usecases/end_stream.dart';
import 'package:streamdash/features/dashboard_streamer/domain/usecases/start_stream.dart';
import 'package:streamdash/features/dashboard_streamer/domain/usecases/update_stream_info.dart';

import '../../../../helpers/fake_stream_repository.dart';

void main() {
  test('StartStream delega en el repositorio', () async {
    final repo = FakeStreamRepository();
    await StartStream(repo).call(title: 'Mi directo', category: 'Música');
    expect(repo.startCalls, 1);
    expect(repo.lastTitle, 'Mi directo');
    expect(repo.lastCategory, 'Música');
  });

  test('EndStream delega en el repositorio', () async {
    final repo = FakeStreamRepository();
    await EndStream(repo).call();
    expect(repo.endCalls, 1);
  });

  test('UpdateStreamInfo delega en el repositorio', () async {
    final repo = FakeStreamRepository();
    await UpdateStreamInfo(repo).call(title: 'Nuevo título');
    expect(repo.updateCalls, 1);
  });
}
