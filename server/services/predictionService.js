/**
 * Overflow Prediction Service
 * Implements a transparent, deterministic mathematical rate-of-fill algorithm to estimate bin overflow timelines.
 * 
 * Mathematical Formulation:
 * ------------------------
 * 1. Fill Rate (R) = ΔFillLevel / ΔTimeHours  (% per hour)
 * 2. Remaining Capacity (C) = 100 - CurrentFillLevel  (%)
 * 3. Estimated Hours to Overflow (T) = C / R  (hours)
 * 
 * Limitations:
 * ------------
 * - Assumes a linear rate of waste accumulation over time.
 * - Does not factor in external anomalies like weather events, public holidays, or commercial foot traffic spikes.
 */

class PredictionService {
  /**
   * Predicts overflow timeline and risk level for a smart bin
   * 
   * @param {Object} params
   * @param {number} params.currentFillLevel - Current percentage (0-100)
   * @param {Date|string} [params.lastCollectedAt] - Timestamp of last collection
   * @param {number} [params.previousFillLevel] - Historical fill level
   * @param {number} [params.hoursElapsed] - Time elapsed between readings in hours
   * @returns {Object} { predictedOverflowHours, riskLevel, averageFillRate, remainingCapacity, method, limitations }
   */
  predictOverflow({
    currentFillLevel,
    lastCollectedAt,
    previousFillLevel,
    hoursElapsed,
  }) {
    const currentFill = Math.min(100, Math.max(0, Number(currentFillLevel) || 0));

    // Handle edge case: Bin is already full or overflowing
    if (currentFill >= 100) {
      return {
        predictedOverflowHours: 0,
        riskLevel: 'critical',
        averageFillRate: 0,
        remainingCapacity: 0,
        method: 'Immediate Overflow Alert',
        limitations: 'Bin is already at 100% capacity and requires immediate sanitation dispatch.',
      };
    }

    const remainingCapacity = 100 - currentFill;

    // 1. Calculate Average Fill Rate (% per hour)
    let fillRate = 2.5; // Default baseline fill rate (2.5% per hour ~ 40 hours to full)

    if (previousFillLevel !== undefined && hoursElapsed && hoursElapsed > 0) {
      const deltaFill = currentFill - Number(previousFillLevel);
      if (deltaFill > 0) {
        fillRate = deltaFill / Number(hoursElapsed);
      }
    } else if (lastCollectedAt) {
      const collectionDate = new Date(lastCollectedAt);
      const now = new Date();
      const diffMs = now.getTime() - collectionDate.getTime();
      const elapsedHours = Math.max(1, diffMs / (1000 * 60 * 60)); // Convert ms to hours

      fillRate = currentFill / elapsedHours;
    }

    // Ensure fillRate is a positive number to prevent division by zero or negative time
    fillRate = Math.max(0.1, fillRate);

    // 2. Estimate hours remaining until 100% overflow
    const predictedOverflowHours = Math.round((remainingCapacity / fillRate) * 10) / 10;

    // 3. Determine Risk Level
    let riskLevel = 'low';
    if (currentFill >= 90 || predictedOverflowHours <= 6) {
      riskLevel = 'critical';
    } else if (currentFill >= 70 || predictedOverflowHours <= 12) {
      riskLevel = 'high';
    } else if (currentFill >= 40 || predictedOverflowHours <= 24) {
      riskLevel = 'medium';
    }

    return {
      predictedOverflowHours,
      riskLevel,
      averageFillRatePerHour: Math.round(fillRate * 100) / 100,
      remainingCapacityPercent: remainingCapacity,
      method: 'Mathematical Rate-of-Fill Linear Extrapolation',
      limitations:
        'Prediction model assumes linear accumulation based on recent rate-of-fill data. It does not account for sudden weather anomalies or irregular crowd events.',
    };
  }
}

export default new PredictionService();
