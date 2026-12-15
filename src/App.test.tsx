import { render, screen, waitFor } from '@testing-library/react';
import { App } from './App';
import userEvent from '@testing-library/user-event';
import { getCurrentWeather, searchCity } from './services/weatherService';
import { afterEach, beforeEach, vi } from 'vitest';
import type { SavedLocation } from './types/weather';

vi.mock('./services/weatherService', () => ({
  searchCity: vi.fn(),
  getCurrentWeather: vi.fn(),
}));

const savedWarsaw: SavedLocation = {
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
const savedLondon: SavedLocation = {
  ...savedWarsaw,
  id: '2',
  name: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  status: 'loading',
};

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
});
afterEach(() => {
  vi.restoreAllMocks();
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

    localStorage.setItem('saved-locations', JSON.stringify([savedWarsaw]));

    render(<App />);

    expect(screen.getByText(/warsaw/iu)).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: /remove/iu });
    await user.click(removeButton);

    expect(screen.queryByText(/warsaw/iu)).not.toBeInTheDocument();
    expect(screen.getByText(/no saved locations yet\./iu)).toBeInTheDocument();
  });

  test('refreshes a saved location and updates its weather', async () => {
    const user = userEvent.setup();

    localStorage.setItem('saved-locations', JSON.stringify([savedWarsaw]));

    vi.mocked(getCurrentWeather).mockResolvedValue({
      tempC: 20,
      code: 1,
      fetchedAt: 987654321,
    });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    expect(await screen.findByText('20.0°C')).toBeInTheDocument();

    expect(getCurrentWeather).toHaveBeenCalledWith(52.2297, 21.0122, expect.any(AbortSignal));
  });

  test('displays an error when refreshing a saved location fails', async () => {
    const user = userEvent.setup();

    localStorage.setItem('saved-locations', JSON.stringify([savedWarsaw]));

    vi.mocked(getCurrentWeather).mockRejectedValue(new Error('Network error'));

    render(<App />);

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
  });

  test('refreshes two loading locations independently with separate AbortSignals', async () => {
    localStorage.setItem(
      'saved-locations',
      JSON.stringify([{ ...savedWarsaw, status: 'loading' }, savedLondon]),
    );

    vi.mocked(getCurrentWeather).mockResolvedValue({
      tempC: 18,
      code: 1,
      fetchedAt: 987654321,
    });

    render(<App />);

    await waitFor(() => {
      expect(getCurrentWeather).toHaveBeenCalledTimes(2);
    });

    const calls = vi.mocked(getCurrentWeather).mock.calls;

    expect(calls[0][2]).toBeInstanceOf(AbortSignal);
    expect(calls[1][2]).toBeInstanceOf(AbortSignal);
    expect(calls[0][2]).not.toBe(calls[1][2]);
  });

  test('aborts in-flight refresh request when location is removed', async () => {
    const user = userEvent.setup();
    let requestSignal: AbortSignal | undefined;

    localStorage.setItem('saved-locations', JSON.stringify([savedWarsaw]));

    vi.mocked(getCurrentWeather).mockImplementation((_lat, _lon, signal) => {
      requestSignal = signal;

      return new Promise((resolve) => {
        signal.addEventListener('abort', () => resolve({ tempC: 0, code: 0, fetchedAt: 0 }), {
          once: true,
        });
      });
    });

    render(<App />);

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    await waitFor(() => {
      expect(getCurrentWeather).toHaveBeenCalledTimes(1);
    });

    expect(requestSignal?.aborted).toBe(false);

    await user.click(screen.getByRole('button', { name: /remove/iu }));

    await waitFor(() => {
      expect(requestSignal?.aborted).toBe(true);
    });
  });

  test('shows Error Boundary fallback and logs the error', async () => {
    const user = userEvent.setup();
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: /trigger test error/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');

    expect(screen.getByRole('button', { name: /reload page/iu })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();

    expect(errorLog).toHaveBeenCalledWith('Uncaught error:', expect.any(Error), expect.any(Object));
  });
});
