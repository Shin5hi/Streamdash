import 'package:flutter/material.dart';

import 'core/constants/app_constants.dart';
import 'core/theme/app_theme.dart';
import 'features/dashboard_streamer/presentation/dashboard_streamer.dart';
import 'features/obs_overlay/presentation/obs_overlay_view.dart';

/// Widget raíz de la aplicación.
///
/// El proyecto contiene únicamente dos vistas:
///  - [DashboardStreamerPage] (`/`)      → panel de control del streamer (9:16).
///  - [ObsOverlayView]      (`/overlay`) → overlay transparente para OBS (9:16).
class StreamdashApp extends StatelessWidget {
  const StreamdashApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.dark,
      initialRoute: AppConstants.dashboardRoute,
      routes: <String, WidgetBuilder>{
        AppConstants.dashboardRoute: (_) => const DashboardStreamerPage(),
        AppConstants.overlayRoute: (_) => const ObsOverlayView(),
      },
    );
  }
}
