import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { getCurrentWeather, searchCity } from '../services/weatherService';
import type { SavedLocation, Units } from '../types/weather';

type SearchRequest = {
  city: string;
  units: Units;
};

async function fetchWeatherForCity(
  request: SearchRequest,
  signal: AbortSignal,
): Promise<SavedLocation> {
  const city = await searchCity(request.city, signal);
  const weather = await getCurrentWeather(city.latitude, city.longitude, signal);

  return {
    id: String(city.id),
    name: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    units: request.units,
    weather,
    status: 'success',
  };
}

async function runSearchRequest(
  request: SearchRequest,
  signal: AbortSignal,
  setIsSearching: Dispatch<SetStateAction<boolean>>,
  setSearchError: Dispatch<SetStateAction<string | null>>,
  setSearchResult: Dispatch<SetStateAction<SavedLocation | null>>,
): Promise<void> {
  setIsSearching(true);
  setSearchError(null);
  setSearchResult(null);

  try {
    const result = await fetchWeatherForCity(request, signal);

    if (!signal.aborted) {
      setSearchResult(result);
    }
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
      return;
    }

    setSearchError(error instanceof Error ? error.message : 'Failed to fetch weather');
  } finally {
    if (!signal.aborted) {
      setIsSearching(false);
    }
  }
}

function useSearchWeatherEffect(
  searchRequest: SearchRequest | null,
  setIsSearching: Dispatch<SetStateAction<boolean>>,
  setSearchError: Dispatch<SetStateAction<string | null>>,
  setSearchResult: Dispatch<SetStateAction<SavedLocation | null>>,
): void {
  useEffect(() => {
    if (!searchRequest) {
      return;
    }

    const controller = new AbortController();

    void runSearchRequest(
      searchRequest,
      controller.signal,
      setIsSearching,
      setSearchError,
      setSearchResult,
    );

    return () => controller.abort();
  }, [searchRequest, setIsSearching, setSearchError, setSearchResult]);
}

export function useWeatherSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [searchResult, setSearchResult] = useState<SavedLocation | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (data: SearchRequest) => {
    setSearchRequest(data);
  };

  useSearchWeatherEffect(searchRequest, setIsSearching, setSearchError, setSearchResult);

  return {
    searchRequest,
    searchResult,
    searchError,
    isSearching,
    handleSearch,
  };
}
