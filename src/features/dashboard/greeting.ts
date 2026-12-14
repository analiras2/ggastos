const MORNING_START_HOUR = 5;
const AFTERNOON_START_HOUR = 12;
const EVENING_START_HOUR = 18;

// "Bom dia" / "Boa tarde" / "Boa noite" for the hour of the day (0-23).
export function greetingForHour(hour: number): string {
  if (hour >= MORNING_START_HOUR && hour < AFTERNOON_START_HOUR) {
    return 'Bom dia';
  }
  if (hour >= AFTERNOON_START_HOUR && hour < EVENING_START_HOUR) {
    return 'Boa tarde';
  }
  return 'Boa noite';
}
