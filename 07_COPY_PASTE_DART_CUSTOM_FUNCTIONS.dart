import 'dart:math' as math;
import 'package:intl/intl.dart';

// 1. High-Precision Currency Node
String formatJefisCurrency(double amount, String code) {
  final format = NumberFormat.currency(
    symbol: code == 'TZS' ? 'TSh ' : '\$ ',
    decimalDigits: code == 'TZS' ? 0 : 2,
  );
  return format.format(amount);
}

// 2. Spatial Node: Distance Math
double calculateDistance(double lat1, double lon1, double lat2, double lng2) {
  const p = 0.017453292519943295;
  final a = 0.5 - math.cos((lat2 - lat1) * p) / 2 +
      math.cos(lat1 * p) * math.cos(lat2 * p) * (1 - math.cos((lng2 - lon1) * p)) / 2;
  return 12742 * math.asin(math.sqrt(a)); // Output in KM
}

// 3. Temporal Node: Relative Time
String getRelativePulse(DateTime timestamp) {
  final diff = DateTime.now().difference(timestamp);
  if (diff.inDays > 0) return '${diff.inDays}d ago';
  if (diff.inHours > 0) return '${diff.inHours}h ago';
  if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
  return 'Just now';
}