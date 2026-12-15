import type { SavedLocation } from '../../types/weather';
import { formatTemperature } from '../../utils/formatTemperature';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefresh: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function SavedLocations({ locations, onRefresh, onRemove }: SavedLocationsProps) {
  return (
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
                onClick={() => onRefresh(location.id)}
                disabled={location.status === 'loading'}
              >
                {location.status === 'loading' ? 'Refreshing...' : 'Refresh'}
              </button>
              <button type="button" onClick={() => onRemove(location.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
