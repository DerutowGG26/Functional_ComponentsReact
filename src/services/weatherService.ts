export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface CurrentWeatherResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
    time: string;
  };
}

export async function searchCity(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
  });

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Failed to search city: ${response.status}`);
  }

  const data = (await response.json()) as GeocodingResponse;
  const result = data.results?.[0];

  if (!result) {
    throw new Error(`City not found: ${city}`);
  }

  return result;
}

export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<{ tempC: number; code: number; fetchedAt: number }> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch weather: ${response.status}`);
  }

  const data = (await response.json()) as CurrentWeatherResponse;

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
