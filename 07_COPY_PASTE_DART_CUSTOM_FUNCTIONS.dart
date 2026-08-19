import 'dart:math' as math;

/* 
 * 1. Financial Engine: calculateNPV
 * NPV = SUM(Cash Flow / (1 + r)^t) - Initial Investment
 */
double calculateNPV(double initialInvestment, double discountRate, List<double> flows) {
  double r = discountRate / 100;
  double pv = 0;
  for (int i = 0; i < flows.length; i++) {
    pv += flows[i] / math.pow(1 + r, i + 1);
  }
  return pv - initialInvestment;
}

/* 
 * 2. Spatial Engine: truncateCoordinates
 * Truncates to 3 decimal places for ~110m privacy box.
 */
List<double> truncateCoordinates(double lat, double lng) {
  return [
    (lat * 1000).round() / 1000,
    (lng * 1000).round() / 1000
  ];
}

/* 
 * 3. Business Engine: calculateProgress
 * Used for Goal/Milestone tracking.
 */
int calculateProgress(double current, double target) {
  if (target <= 0) return 0;
  return math.min(100, ((current / target) * 100).round());
}