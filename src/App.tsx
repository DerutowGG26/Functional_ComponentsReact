import SearchBar from './components/SearchBar/SearchBar';
import { useLocalStorage } from './hooks/useLocalStorage';
import { locationsReducer } from './reducers/locationsReducer';
import { useEffect, useReducer, useState } from 'react';
import type { SavedLocation, Units } from './types/weather';

export function App() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations] = useReducer(locationsReducer, storedLocations);
  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);
  const [searchRequest, setSearchRequest] = useState<{
    city: string;
    units: Units;
  } | null>(null);
  const handleSearch = (data: { city: string; units: Units }) => {
    setSearchRequest(data);
  };
  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      <section aria-labelledby="saved-locations-heading">
        <h2 id="saved-locations-heading">Saved locations</h2>

        {locations.length === 0 ? (
          <p>No saved locations yet.</p>
        ) : (
          <ul>
            {locations.map((location) => (
              <li key={location.id}>
                {location.name} — {location.status}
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
