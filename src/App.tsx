import { useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import SavedLocations from './components/SavedLocations/SavedLocations';
import SearchBar from './components/SearchBar/SearchBar';
import SearchResult from './components/SearchResult/SearchResult';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import './App.css';
import type { SavedLocation } from './types/weather';

function ErrorTrigger({ active }: { active: boolean }) {
  if (active) {
    throw new Error('Test error triggered');
  }

  return null;
}
function saveSearchResult(
  searchResult: SavedLocation | null,
  isAlreadySaved: boolean,
  addLocation: (location: SavedLocation) => void,
): void {
  if (!searchResult || isAlreadySaved) {
    return;
  }

  addLocation(searchResult);
}
export function App() {
  const { locations, addLocation, refreshLocation, removeLocation } = useSavedLocations();
  const { searchRequest, searchResult, searchError, isSearching, handleSearch } =
    useWeatherSearch();
  const [triggerError, setTriggerError] = useState(false);

  const isAlreadySaved = searchResult
    ? locations.some((location) => location.id === searchResult.id)
    : false;

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>

      <ErrorBoundary>
        <SearchBar onSearch={handleSearch} />

        <SearchResult
          searchResult={searchResult}
          isSearching={isSearching}
          searchError={searchError}
          isAlreadySaved={isAlreadySaved}
          onSave={() => saveSearchResult(searchResult, isAlreadySaved, addLocation)}
        />

        <SavedLocations
          locations={locations}
          onRefresh={refreshLocation}
          onRemove={removeLocation}
        />

        <button className="test-error-button" type="button" onClick={() => setTriggerError(true)}>
          Trigger test error
        </button>

        <ErrorTrigger active={triggerError} />
      </ErrorBoundary>

      {searchRequest && (
        <p>
          Last search: {searchRequest.city} ({searchRequest.units})
        </p>
      )}
    </main>
  );
}
