import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCurrentWeather, searchCity } from './weatherService';

// eslint-disable-next-line max-lines-per-function
describe('weatherService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // eslint-disable-next-line max-lines-per-function
  describe('searchCity', () => {
    it('returns city coordinates and passes AbortSignal when city is found', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            results: [
              {
                id: 756135,
                name: 'Warsaw',
                latitude: 52.2297,
                longitude: 21.0122,
              },
            ],
          }),
      });
      vi.stubGlobal('fetch', fetchMock);

      const controller = new AbortController();
      const result = await searchCity('Warsaw', controller.signal);

      expect(result).toEqual({
        id: 756135,
        name: 'Warsaw',
        latitude: 52.2297,
        longitude: 21.0122,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toContain('https://geocoding-api.open-meteo.com/v1/search');
      expect(url).toContain('name=Warsaw');
      expect(url).toContain('count=1');
      expect(options).toEqual({ signal: controller.signal });
    });

    it('throws an Error when city is not found', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });
      vi.stubGlobal('fetch', fetchMock);

      const controller = new AbortController();

      await expect(searchCity('UnknownCity', controller.signal)).rejects.toThrow();
    });

    it('throws an Error when geocoding API returns an HTTP error', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      });
      vi.stubGlobal('fetch', fetchMock);

      const controller = new AbortController();

      await expect(searchCity('Warsaw', controller.signal)).rejects.toThrow();
    });
  });

  describe('getCurrentWeather', () => {
    it('returns tempC, code, fetchedAt and requests celsius with AbortSignal', async () => {
      vi.spyOn(Date, 'now').mockReturnValue(1700000000000);

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            current: {
              temperature_2m: 19.5,
              weather_code: 2,
              time: '2026-12-14T20:00',
            },
          }),
      });
      vi.stubGlobal('fetch', fetchMock);

      const controller = new AbortController();
      const weather = await getCurrentWeather(52.2297, 21.0122, controller.signal);

      expect(weather).toEqual({
        tempC: 19.5,
        code: 2,
        fetchedAt: 1700000000000,
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toContain('https://api.open-meteo.com/v1/forecast');
      expect(url).toContain('latitude=52.2297');
      expect(url).toContain('longitude=21.0122');
      expect(url).toContain('temperature_unit=celsius');
      expect(options).toEqual({ signal: controller.signal });
    });

    it('throws an Error when forecast API returns an HTTP error', async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      });
      vi.stubGlobal('fetch', fetchMock);

      const controller = new AbortController();

      await expect(getCurrentWeather(52.2297, 21.0122, controller.signal)).rejects.toThrow();
    });
  });
});
