import { render, screen } from '@testing-library/react';
import { App } from './App';
import userEvent from '@testing-library/user-event';
import { getCurrentWeather, searchCity } from './services/weatherService';
import { beforeEach, vi } from 'vitest';
import type { SavedLocation } from './types/weather';

vi.mock('./services/weatherService', () => ({
  searchCity: vi.fn(),
  getCurrentWeather: vi.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
});

describe('App', () => {
  test('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  test('display last searched city and units after search', async () => {
    const user = userEvent.setup();
    vi.mocked(searchCity).mockResolvedValue({
      id: 1,
      name: 'Warsaw',
      latitude: 52.2297,
      longitude: 21.0122,
    });

    vi.mocked(getCurrentWeather).mockResolvedValue({
      tempC: 12,
      code: 3,
      fetchedAt: 123456789,
    });

    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city name/iu });
    const unitsSelect = screen.getByRole('combobox', { name: /temperature units/iu });
    const searchButton = screen.getByRole('button', { name: /search/iu });

    await user.type(cityInput, 'Warsaw');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(searchButton);

    expect(screen.getByText(/last search: warsaw \(imperial\)/iu)).toBeInTheDocument();
    expect(await screen.findByText(/Warsaw: 53\.6°F/iu)).toBeInTheDocument();
  });

  test('displays an error alert when weather fetch fails', async () => {
    const user = userEvent.setup();

    vi.mocked(searchCity).mockResolvedValue({
      id: 1,
      name: 'Warsaw',
      latitude: 52.2297,
      longitude: 21.0122,
    });

    vi.mocked(getCurrentWeather).mockRejectedValue(new Error('Failed to fetch weather: 500'));

    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city name/iu });
    const searchButton = screen.getByRole('button', { name: /search/iu });

    await user.type(cityInput, 'Warsaw');
    await user.click(searchButton);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/failed to fetch weather: 500/iu);
  });

  test('saves found location and disables save button to prevent duplicates', async () => {
    const user = userEvent.setup();

    vi.mocked(searchCity).mockResolvedValue({
      id: 1,
      name: 'Warsaw',
      latitude: 52.2297,
      longitude: 21.0122,
    });

    vi.mocked(getCurrentWeather).mockResolvedValue({
      tempC: 12,
      code: 3,
      fetchedAt: 123456789,
    });

    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city name/iu });
    const searchButton = screen.getByRole('button', { name: /search/iu });

    await user.type(cityInput, 'Warsaw');
    await user.click(searchButton);

    expect(await screen.findByText(/12\.0°C/iu)).toBeInTheDocument();

    const saveButton = screen.getByRole('button', { name: /save location/iu });
    await user.click(saveButton);

    expect(screen.getByText(/status: success/iu)).toBeInTheDocument();
    expect(saveButton).toBeDisabled();
  });

  test('removes a saved location from the list', async () => {
    const user = userEvent.setup();
    const savedLocation: SavedLocation = {
      id: '1',
      name: 'Warsaw',
      latitude: 52.2297,
      longitude: 21.0122,
      units: 'metric',
      status: 'success',
      weather: {
        tempC: 12,
        code: 3,
        fetchedAt: 123456789,
      },
    };

    localStorage.setItem('saved-locations', JSON.stringify([savedLocation]));

    render(<App />);

    expect(screen.getByText(/warsaw/iu)).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: /remove/iu });
    await user.click(removeButton);

    expect(screen.queryByText(/warsaw/iu)).not.toBeInTheDocument();
    expect(screen.getByText(/no saved locations yet\./iu)).toBeInTheDocument();
  });
});
