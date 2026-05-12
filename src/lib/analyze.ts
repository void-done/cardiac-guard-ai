export function analyzeHeartRate(heart_rate: number) {
  let status = "normal";
  let risk = "low";
  let message = "Stable heart rate";

  if (heart_rate > 120) {
    status = "critical";
    risk = "high";
    message = "Tachycardia detected";
  } else if (heart_rate > 100) {
    status = "warning";
    risk = "medium";
    message = "Above normal range";
  } else if (heart_rate < 60) {
    status = "warning";
    risk = "medium";
    message = "Bradycardia detected";
  }

  return {
    heart_rate,
    status,
    risk,
    message,
    timestamp: new Date().toISOString(),
  };
}