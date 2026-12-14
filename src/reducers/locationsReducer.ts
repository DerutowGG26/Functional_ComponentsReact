import type { SavedLocation } from '../types/weather';

export type LocationsAction =
  | { type: 'ADD_LOCATION'; location: SavedLocation }
  | { type: 'REMOVE_LOCATION'; id: string }
  | { type: 'FETCH_STARTED'; id: string }
  | {
      type: 'FETCH_SUCCEEDED';
      id: string;
      weather: {
        tempC: number;
        code: number;
        fetchedAt: number;
      };
    }
  | { type: 'FETCH_FAILED'; id: string; error: string };

export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return [...state, action.location];
    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.id);
    case 'FETCH_STARTED':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              status: 'loading' as const,
              error: undefined,
            }
          : location,
      );
    case 'FETCH_SUCCEEDED':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              status: 'success' as const,
              weather: action.weather,
              error: undefined,
            }
          : location,
      );
    case 'FETCH_FAILED':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              status: 'error' as const,
              error: action.error,
            }
          : location,
      );
    default:
      return state;
  }
}
