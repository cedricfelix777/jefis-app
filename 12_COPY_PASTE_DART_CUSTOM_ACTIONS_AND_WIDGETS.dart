import 'package:firebase_database/firebase_database.dart';
import 'package:vibration/vibration.dart';

/**
 * @fileOverview High-Fidelity Jefis Dart Actions.
 * Optimized for RTDB Pulse synchronization.
 */

// 1. Async RTDB Pulse Listener
Future setupRTDBPulseListener(String path, Future<dynamic> Function(dynamic) callback) async {
  final ref = FirebaseDatabase.instance.ref(path);
  ref.onValue.listen((event) {
    callback(event.snapshot.value);
  });
}

// 2. High-Fidelity Haptic Pulse
Future triggerHapticSignal(String type) async {
  bool? hasVibrator = await Vibration.hasVibrator();
  if (hasVibrator == true) {
    if (type == 'success') {
      Vibration.vibrate(pattern: [0, 50, 30, 50]);
    } else if (type == 'error') {
      Vibration.vibrate(duration: 200);
    } else {
      Vibration.vibrate(duration: 15);
    }
  }
}

// 3. Immersive Video Unmount (Hardware Recovery)
Future clearHardwareMemory() async {
  // Logic to explicitly stop and dispose of all video controllers
  // In FlutterFlow, this is usually handled by unmounting the page
}