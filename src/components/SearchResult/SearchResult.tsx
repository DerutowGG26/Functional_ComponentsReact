import type { SavedLocation } from '../../types/weather';
import { formatTemperature } from '../../utils/formatTemperature';

interface SearchResultProps {
  searchResult: SavedLocation | null;
  isSearching: boolean;
  searchError: string | null;
  isAlreadySaved: boolean;
  onSave: () => void;
}

export default function SearchResult({
  searchResult,
  isSearching,
  searchError,
  isAlreadySaved,
  onSave,
}: SearchResultProps) {
  const displayTemp = searchResult?.weather
    ? formatTemperature(searchResult.weather.tempC, searchResult.units)
    : null;

  return (
    <section aria-labelledby="search-result-heading">
      <h2 id="search-result-heading">Search result</h2>

      {isSearching && <p>Loading weather...</p>}

      {searchError && <p role="alert">{searchError}</p>}

      {!isSearching && !searchError && searchResult && searchResult.weather && (
        <div>
          <p>
            {searchResult.name}: {displayTemp}
          </p>
          <button type="button" onClick={onSave} disabled={isAlreadySaved}>
            Save location
          </button>
        </div>
      )}
    </section>
  );
}
