import { useEffect, useReducer, useRef } from 'react';
import type { Dispatch } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { locationsReducer, type LocationsAction } from '../reducers/locationsReducer';
import { getCurrentWeather } from '../services/weatherService';
import type { SavedLocation } from '../types/weather';

function abortRemovedRequests(
  locations: SavedLocation[],
  controllers: Map<string, AbortController>,
): void {
  const currentIds = new Set(locations.map((location) => location.id));

  for (const [id, controller] of controllers) {
    if (!currentIds.has(id)) {
      controller.abort();
      controllers.delete(id);
    }
  }
}

function startWeatherRequest(
  location: SavedLocation,
  controllers: Map<string, AbortController>,
  dispatch: Dispatch<LocationsAction>,
): void {
  const controller = new AbortController();
  controllers.set(location.id, controller);

  void getCurrentWeather(location.latitude, location.longitude, controller.signal)
    .then((weather) => {
      if (controller.signal.aborted) return;

      dispatch({
        type: 'FETCH_SUCCEEDED',
        id: location.id,
        weather,
      });
    })
    .catch((error: unknown) => {
      if (controller.signal.aborted) return;

      dispatch({
        type: 'FETCH_FAILED',
        id: location.id,
        error: error instanceof Error ? error.message : 'Failed to fetch weather',
      });
    })
    .finally(() => {
      if (controllers.get(location.id) === controller) {
        controllers.delete(location.id);
      }
    });
}

function useLocationWeatherRefresh(
  locations: SavedLocation[],
  dispatch: Dispatch<LocationsAction>,
): void {
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const controllers = controllersRef.current;

    abortRemovedRequests(locations, controllers);

    for (const location of locations) {
      if (location.status !== 'loading' || controllers.has(location.id)) {
        continue;
      }

      startWeatherRequest(location, controllers, dispatch);
    }
  }, [locations, dispatch]);

  useEffect(() => {
    const controllers = controllersRef.current;

    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }

      controllers.clear();
    };
  }, []);
}

export function useSavedLocations() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(locationsReducer, storedLocations);

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  useLocationWeatherRefresh(locations, dispatch);

  const addLocation = (location: SavedLocation) => {
    dispatch({
      type: 'ADD_LOCATION',
      location,
    });
  };

  const refreshLocation = (id: string) => {
    dispatch({
      type: 'FETCH_STARTED',
      id,
    });
  };

  const removeLocation = (id: string) => {
    dispatch({
      type: 'REMOVE_LOCATION',
      id,
    });
  };

  return {
    locations,
    addLocation,
    refreshLocation,
    removeLocation,
  };
}
