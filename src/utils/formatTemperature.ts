import type { Units } from '../types/weather';

export function formatTemperature(tempC: number, units: Units): string {
  const temperature = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;

  const symbol = units === 'imperial' ? '°F' : '°C';

  return `${temperature.toFixed(1)}${symbol}`;
}
