import 'dart:math' as math;
import 'package:intl/intl.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

/**
 * @fileOverview High-Fidelity Jefis Dart Logic.
 * Optimized for FlutterFlow Custom Functions.
 */

// 1. Unified Currency Pulse (TZS/USD)
String formatJefisCurrency(double amount, String currencyCode) {
  final format = NumberFormat.currency(
    symbol: currencyCode == 'TZS' ? 'TZS ' : '\$',
    decimalDigits: currencyCode == 'TZS' ? 0 : 2,
  );
  return format.format(amount);
}

// 2. Spatial Node Calculation (Haversine)
double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
  const p = 0.017453292519943295;
  final a = 0.5 - math.cos((lat2 - lat1) * p) / 2 +
      math.cos(lat1 * p) * math.cos(lat2 * p) *
      (1 - math.cos((lon2 - lon1) * p)) / 2;
  return 12742 * math.asin(math.sqrt(a));
}

// 3. Temporal Node Sync (Relative Time)
String formatRelativeTimestamp(DateTime timestamp) {
  final now = DateTime.now();
  final difference = now.difference(timestamp);

  if (difference.inSeconds < 60) return 'Just now';
  if (difference.inMinutes < 60) return '${difference.inMinutes}m ago';
  if (difference.inHours < 24) return '${difference.inHours}h ago';
  if (difference.inDays < 7) return '${difference.inDays}d ago';
  return DateFormat('MMM dd').format(timestamp);
}

// 4. Financial Appraisal Node (NPV Calculation)
double calculateNPV(double initialInvestment, double discountRate, List<double> cashFlows) {
  double npv = -initialInvestment;
  for (int t = 0; i < cashFlows.length; t++) {
    npv += cashFlows[t] / math.pow(1 + (discountRate / 100), t + 1);
  }
  return npv;
}