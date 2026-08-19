import 'package:firebase_database/firebase_database.dart';
import 'package:vibration/vibrate.dart';

// 1. RTDB Counter Listener
Future<void> listenToLiveCounter(String nodeId, Function(int) onUpdate) async {
  DatabaseReference ref = FirebaseDatabase.instance.ref("counters/$nodeId");
  ref.onValue.listen((event) {
    final val = event.snapshot.value as Map?;
    if (val != null) onUpdate(val['likesCount'] ?? 0);
  });
}

// 2. Tactical Haptic Pulse
Future<void> triggerTacticalHaptic(String intensity) async {
  if (intensity == 'strong') {
    Vibration.vibrate(pattern: [0, 50, 20, 50], intensities: [0, 255, 0, 255]);
  } else {
    Vibration.vibrate(duration: 15);
  }
}