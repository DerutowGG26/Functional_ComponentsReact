import { useEffect, useReducer, useRef, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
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

function ErrorTrigger({ active }: { active: boolean }) {
  if (active) {
    throw new Error('Test error triggered');
  }

  return null;
}

export function App() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(locationsReducer, storedLocations);
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  useEffect(() => {
    const controllers = controllersRef.current;
    const currentIds = new Set(locations.map((location) => location.id));

    for (const [id, controller] of controllers) {
      if (!currentIds.has(id)) {
        controller.abort();
        controllers.delete(id);
      }
    }

    for (const location of locations) {
      if (location.status !== 'loading' || controllers.has(location.id)) {
        continue;
      }

      const controller = new AbortController();
      controllers.set(location.id, controller);

      void getCurrentWeather(location.latitude, location.longitude, controller.signal)
        .then((weather) => {
          if (controller.signal.aborted) return;

          dispatch({
            type: 'FETCH_SUCCEEDED',
            id: location.id,
            weather,
          });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;

          dispatch({
            type: 'FETCH_FAILED',
            id: location.id,
            error: error instanceof Error ? error.message : 'Failed to fetch weather',
          });
        })
        .finally(() => {
          if (controllers.get(location.id) === controller) {
            controllers.delete(location.id);
          }
        });
    }
  }, [locations]);

  useEffect(() => {
    const controllers = controllersRef.current;

    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }

      controllers.clear();
    };
  }, []);

  const [searchRequest, setSearchRequest] = useState<{
    city: string;
    units: Units;
  } | null>(null);
  const [searchResult, setSearchResult] = useState<SavedLocation | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [triggerError, setTriggerError] = useState(false);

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

      <ErrorBoundary>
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
                    onClick={() => dispatch({ type: 'FETCH_STARTED', id: location.id })}
                    disabled={location.status === 'loading'}
                  >
                    {location.status === 'loading' ? 'Refreshing...' : 'Refresh'}
                  </button>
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

        <button type="button" onClick={() => setTriggerError(true)}>
          Trigger test error
        </button>

        <ErrorTrigger active={triggerError} />
      </ErrorBoundary>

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
