import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'app.dart';

/// Punto de entrada de Streamdash.
///
/// YouTube Shorts Live es estrictamente vertical (9:16), por lo que la
/// aplicación bloquea la orientación en vertical desde el arranque.
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFF0D0D14),
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );

  runApp(const StreamdashApp());
}
