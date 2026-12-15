import type { Units } from '../../types/weather';
import { useState } from 'react';
import type { FormEvent } from 'react';

interface SearchBarProps {
  onSearch: (data: { city: string; units: Units }) => void;
}

function SearchBar(props: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (!trimmedCity) return;

    props.onSearch({
      city: trimmedCity,
      units,
    });
  };
  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city">City name</label>

      <input
        id="city"
        type="text"
        required
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter a city..."
      />
      <label htmlFor="units">Temperature units</label>

      <select
        id="units"
        value={units}
        onChange={(event) => {
          const selectedUnits = event.target.value;

          if (selectedUnits === 'metric' || selectedUnits === 'imperial') {
            setUnits(selectedUnits);
          }
        }}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}

export default SearchBar;
