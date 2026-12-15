import { describe, expect, it } from 'vitest';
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

describe('locationsReducer: add and remove', () => {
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
});

describe('locationsReducer: FETCH_STARTED', () => {
  it('sets status to loading, clears error, and keeps weather', () => {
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
});

describe('locationsReducer: FETCH_SUCCEEDED', () => {
  it('saves weather, sets success status, and clears error', () => {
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
});

describe('locationsReducer: FETCH_FAILED', () => {
  it('sets error status and preserves previous weather', () => {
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
});

describe('locationsReducer: targeted updates and immutability', () => {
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
