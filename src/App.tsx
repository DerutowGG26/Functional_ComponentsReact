import { useEffect, useReducer, useState } from 'react';
import SearchBar from './components/SearchBar/SearchBar';
import { useLocalStorage } from './hooks/useLocalStorage';
import { locationsReducer } from './reducers/locationsReducer';
import { getCurrentWeather, searchCity } from './services/weatherService';
import type { SavedLocation, Units } from './types/weather';

function formatTemperature(tempC: number, units: Units): string {
  const temperature = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;

  const symbol = units === 'imperial' ? '°F' : '°C';

  return `${temperature.toFixed(1)}${symbol}`;
}

export function App() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(locationsReducer, storedLocations);

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  const [searchRequest, setSearchRequest] = useState<{
    city: string;
    units: Units;
  } | null>(null);
  const [searchResult, setSearchResult] = useState<SavedLocation | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (data: { city: string; units: Units }) => {
    setSearchRequest(data);
  };

  useEffect(() => {
    if (!searchRequest) {
      return;
    }

    const request = searchRequest;
    const controller = new AbortController();

    async function loadWeather() {
      setIsSearching(true);
      setSearchError(null);
      setSearchResult(null);

      try {
        const city = await searchCity(request.city, controller.signal);
        const weather = await getCurrentWeather(city.latitude, city.longitude, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        setSearchResult({
          id: String(city.id),
          name: city.name,
          latitude: city.latitude,
          longitude: city.longitude,
          units: request.units,
          weather,
          status: 'success',
        });
      } catch (error) {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }

        setSearchError(error instanceof Error ? error.message : 'Failed to fetch weather');
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }

    void loadWeather();

    return () => controller.abort();
  }, [searchRequest]);

  const isAlreadySaved = searchResult
    ? locations.some((location) => location.id === searchResult.id)
    : false;

  const handleSaveLocation = () => {
    if (!searchResult || isAlreadySaved) {
      return;
    }

    dispatch({
      type: 'ADD_LOCATION',
      location: searchResult,
    });
  };

  const displayTemp = searchResult?.weather
    ? formatTemperature(searchResult.weather.tempC, searchResult.units)
    : null;

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />

      <section aria-labelledby="search-result-heading">
        <h2 id="search-result-heading">Search result</h2>

        {isSearching && <p>Loading weather...</p>}

        {searchError && <p role="alert">{searchError}</p>}

        {!isSearching && !searchError && searchResult && searchResult.weather && (
          <div>
            <p>
              {searchResult.name}: {displayTemp}
            </p>
            <button type="button" onClick={handleSaveLocation} disabled={isAlreadySaved}>
              Save location
            </button>
          </div>
        )}
      </section>

      <section aria-labelledby="saved-locations-heading">
        <h2 id="saved-locations-heading">Saved locations</h2>

        {locations.length === 0 ? (
          <p>No saved locations yet.</p>
        ) : (
          <ul>
            {locations.map((location) => (
              <li key={location.id}>
                <h3>{location.name}</h3>
                {location.weather && (
                  <p>{formatTemperature(location.weather.tempC, location.units)}</p>
                )}
                <p>Status: {location.status}</p>
                {location.status === 'loading' && <p>Loading...</p>}
                {location.status === 'error' && location.error && (
                  <p role="alert">{location.error}</p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'REMOVE_LOCATION',
                      id: location.id,
                    })
                  }
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {searchRequest && (
        <p>
          Last search: {searchRequest.city} ({searchRequest.units})
        </p>
      )}
      <p>
        Open <code>TASK.md</code> for the requirements, then work through them with your AI
        assistant as a coach (see <code>CLAUDE.md</code>). Log every decision in{' '}
        <code>CHANGELOG.md</code>.
      </p>
    </main>
  );
}
