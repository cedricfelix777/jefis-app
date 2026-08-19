
/**
 * @fileOverview Jefis Production-Grade Utility Node.
 * Contains null-safe Dart functions for FlutterFlow implementation.
 */

import 'dart:math' as math;
import 'package:intl/intl.dart';

// 1. CURRENCY NODE: Standardizes ecosystem values across TZS/USD
String formatCurrency(double amount, String currencyCode) {
  final formatter = NumberFormat.currency(
    symbol: currencyCode == 'TZS' ? 'TZS ' : '\$ ',
    decimalDigits: currencyCode == 'TZS' ? 0 : 2,
  );
  return formatter.format(amount);
}

// 2. SPATIAL NODE: Haversine distance math for high-speed GIS discovery
double calculateDistance(double lat1, double lon1, double lat2, double lng2) {
  const p = 0.017453292519943295;
  const c = math.cos;
  final a = 0.5 -
      c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) * (1 - c((lng2 - lon1) * p)) / 2;
  return 12742 * math.asin(math.sqrt(a)); // Result in KM
}

// 3. TEMPORAL NODE: High-fidelity relative timestamp pulse
String getRelativeTimestamp(DateTime timestamp) {
  final now = DateTime.now();
  final difference = now.difference(timestamp);

  if (difference.inSeconds < 60) return 'just now';
  if (difference.inMinutes < 60) return '${difference.inMinutes}m ago';
  if (difference.inHours < 24) return '${difference.inHours}h ago';
  if (difference.inDays < 7) return '${difference.inDays}d ago';
  
  return DateFormat('MMM dd').format(timestamp);
}

// 4. FINANCIAL NODE: Strategic NPV Calculation for Appraisal Tool
double calculateNPV(double initialInvestment, double discountRate, List<double> cashFlows) {
  double npv = -initialInvestment;
  for (int t = 0; t < cashFlows.length; t++) {
    npv += cashFlows[t] / math.pow(1 + (discountRate / 100), t + 1);
  }
  return npv;
}

// 5. PERCENTAGE NODE: For Milestone progress bars
double calculateProgressPercent(double current, double target) {
  if (target <= 0) return 0.0;
  return (current / target).clamp(0.0, 1.0);
}
