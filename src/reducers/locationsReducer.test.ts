import type { SavedLocation } from '../types/weather';
import { locationsReducer } from './locationsReducer';

const warsawLocation: SavedLocation = {
  id: 'warsaw-1',
  name: 'Warsaw',
  latitude: 52.2297,
  longitude: 21.0122,
  units: 'metric',
  status: 'idle',
};

const londonLocation: SavedLocation = {
  id: 'london-1',
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  units: 'metric',
  status: 'idle',
};

describe('locationsReducer', () => {
  it('adds a location on ADD_LOCATION', () => {
    const initialState: SavedLocation[] = [];

    const nextState = locationsReducer(initialState, {
      type: 'ADD_LOCATION',
      location: warsawLocation,
    });

    expect(nextState).toEqual([warsawLocation]);
  });

  it('removes a location by id on REMOVE_LOCATION', () => {
    const initialState: SavedLocation[] = [warsawLocation];

    const nextState = locationsReducer(initialState, {
      type: 'REMOVE_LOCATION',
      id: 'warsaw-1',
    });

    expect(nextState).toEqual([]);
  });

  it('sets status to loading, clears error, and keeps weather on FETCH_STARTED', () => {
    const initialState: SavedLocation[] = [
      {
        ...warsawLocation,
        status: 'error',
        error: 'Network error',
        weather: {
          tempC: 18,
          code: 1,
          fetchedAt: 123,
        },
      },
    ];

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_STARTED',
      id: 'warsaw-1',
    });

    expect(nextState[0].status).toBe('loading');
    expect(nextState[0].error).toBeUndefined();
    expect(nextState[0].weather).toEqual(initialState[0].weather);
  });

  it('saves weather, sets status to success, and clears error on FETCH_SUCCEEDED', () => {
    const initialState: SavedLocation[] = [
      {
        ...warsawLocation,
        status: 'loading',
        error: 'Previous error',
      },
    ];
    const newWeather = {
      tempC: 22,
      code: 0,
      fetchedAt: 456,
    };

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_SUCCEEDED',
      id: 'warsaw-1',
      weather: newWeather,
    });

    expect(nextState[0].status).toBe('success');
    expect(nextState[0].weather).toEqual(newWeather);
    expect(nextState[0].error).toBeUndefined();
  });

  it('sets status to error, saves error message, and preserves previous weather on FETCH_FAILED', () => {
    const initialState: SavedLocation[] = [
      {
        ...warsawLocation,
        status: 'loading',
        weather: {
          tempC: 18,
          code: 1,
          fetchedAt: 123,
        },
      },
    ];

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_FAILED',
      id: 'warsaw-1',
      error: 'Failed to fetch weather',
    });

    expect(nextState[0].status).toBe('error');
    expect(nextState[0].error).toBe('Failed to fetch weather');
    expect(nextState[0].weather).toEqual(initialState[0].weather);
  });

  it('updates only the matching location and leaves others untouched', () => {
    const initialState: SavedLocation[] = [warsawLocation, londonLocation];

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_STARTED',
      id: 'warsaw-1',
    });

    expect(nextState[0].status).toBe('loading');
    expect(nextState[1]).toBe(londonLocation);
  });

  it('does not mutate the original state array or location objects', () => {
    const initialState: SavedLocation[] = [{ ...warsawLocation }];

    const nextState = locationsReducer(initialState, {
      type: 'FETCH_STARTED',
      id: 'warsaw-1',
    });

    expect(nextState).not.toBe(initialState);
    expect(nextState[0]).not.toBe(initialState[0]);
    expect(initialState[0].status).toBe('idle');
  });
});
