# Decision log — Weather Dashboard (Task 1)

## 2026-12-12 — Saved locations state management

- **Did:** Compared `useState` and `useReducer` for managing saved locations.
- **Options considered:** `useState` and `useReducer`. Considered collection updates, individual fetch lifecycle and isolated testing. Read `docs/hooks.md` — Basic Hooks and Advanced Hooks.
- **Decision & justification:** Chose `useReducer` because it will be easier to manage weather data for multiple saved cities.
- **Concepts explained:** Reducer, state, actions, dispatch, pure functions, per-item loading lifecycle.
- **TODO:** Define reducer actions and state transitions.

## 2026-12-12 — Initial project architecture

- **Did:** Selected the initial folder structure and App component responsibility.
- **Options considered:** Technical folder separation vs feature-based structure. Central state owner in App vs App as a composition-only component.
- **Decision & justification:** Chose technical folder separation to avoid excessive nesting. Chose App as the central controller because shared state can be managed in one place and passed to child components through props.
- **Concepts explained:** Component architecture, props, lifting state up, separation of concerns.
- **TODO:** Define TypeScript data models and state ownership for individual components.

## 2026-12-13 — Search form state ownership

- **Did:** Decided where the search form state should live.
- **Options considered:** Local state inside SearchBar vs state lifted to App.tsx.
- **Decision & justification:** Chose local state inside SearchBar because city input and units belong to the search form. This keeps the form logic organized instead of putting every input detail into App.tsx. Submitted values will be passed to App through one callback prop.
- **Concepts explained:** Controlled inputs, local state, callback props, lifting state up.
- **TODO:** Implement SearchBar with useState and a submit handler.

## 2026-12-13 — SearchBar callback structure

- **Did:** Decided how SearchBar will pass search data to App.
- **Options considered:** Passing one object containing city and units vs passing two separate arguments.
- **Decision & justification:** Chose one object `{ city, units }` because named properties make the data easier to understand and reduce confusion when passing multiple values.
- **Concepts explained:** Callback props, object arguments, component communication.
- **TODO:** Define SearchBar props and implement the component.

## 2026-12-13 — Search form validation

- **Did:** Chose the validation approach for the city search form.
- **Options considered:** Native HTML required validation vs custom React validation.
- **Decision & justification:** Chose HTML required because it is simpler to understand and provides built-in browser validation without additional state management.
- **Concepts explained:** HTML forms, required attribute, form submission, preventDefault.
- **TODO:** Implement form submission and callback to App.

## 2026-12-13 — Testing strategy

- **Did:** Selected the initial testing strategy.
- **Options considered:** Individual component tests vs integration tests.
- **Decision & justification:** Chose integration testing as the primary approach because I want to verify that SearchBar and App work correctly together, including passing search data through props.
- **Concepts explained:** Integration testing, unit testing, user-visible behavior.
- **TODO:** Implement SearchBar and App behavior tests.

## 2026-12-13 — SearchBar behavior tests

- **Did:** Added React Testing Library tests for metric and imperial units, city name trimming and empty form validation.
- **Options considered:** Focused component tests and integration tests.
- **Decision & justification:** Chose integration testing as the primary strategy, complemented by focused component tests to cover individual behaviors and edge cases.
- **Concepts explained:** Vitest, React Testing Library, userEvent, mock functions, DOM assertions.
- **TODO:** Add App integration tests and continue testing the reducer and custom hook.

## 2026-12-14 — App integration tests

- **Did:** Added an integration test for searching a city with selected temperature units.
- **Options considered:** Individual component tests vs integration testing of the complete user flow.
- **Decision & justification:** Kept integration testing as the primary strategy because it verifies that SearchBar and App work correctly together from user input to displayed result.
- **Concepts explained:** Integration testing, userEvent, component communication, DOM assertions.
- **TODO:** Define reducer state structure, actions and state transitions.

## 2026-12-14 — Reducer state structure

- **Did:** Chose the state structure for saved locations.
- **Options considered:** A direct array of SavedLocation objects vs an object containing a locations array.
- **Decision & justification:** Chose a direct array because this assignment requires straightforward collection operations, and a more complex structure is unnecessary.
- **Concepts explained:** Reducer state shape, arrays, collection updates.
- **TODO:** Define reducer actions and state transitions.

## 2026-12-14 — Reducer action design

- **Did:** Selected the reducer action structure for saved locations.
- **Options considered:** Explicit actions for each event vs a universal UPDATE_LOCATION action.
- **Decision & justification:** Chose explicit actions because they demonstrate individual state transitions and make the reducer easier to understand, explain and test.
- **Concepts explained:** Reducer actions, state transitions, immutable updates, discriminated unions.
- **TODO:** Define action payloads and implement reducer transitions.

## 2026-12-14 — Reducer action payload structure

- **Did:** Chose how data will be passed to reducer actions.
- **Options considered:** Nested payload object vs direct properties inside action.
- **Decision & justification:** Chose direct properties because they are easier to read and understand.
- **Concepts explained:** Action objects, discriminated unions, TypeScript types.
- **TODO:** Define action types and implement reducer transitions.

## 2026-12-14 — Reducer fetch lifecycle behavior

- **Did:** Defined how previous weather data and error messages behave during refetching.
- **Options considered:** Clear or retain errors during new requests; preserve or remove cached weather after failed requests.
- **Decision & justification:** Chose to clear outdated errors when fetching starts or succeeds, while preserving the previous weather data after a failed request because it remains useful as cached information.
- **Concepts explained:** Cached data, error state, loading lifecycle, immutable updates.
- **TODO:** Test all reducer transitions.

## 2026-12-14 — Saved locations reducer implementation

- **Did:** Implemented five reducer actions and seven tests covering collection updates, fetch lifecycle, cached weather and immutability.
- **Options considered:** Individual reducer actions vs universal update action.
- **Decision & justification:** Used explicit actions to make state transitions easier to understand and test.
- **Concepts explained:** Reducers, discriminated unions, immutable updates, array map and filter.
- **TODO:** Integrate reducer into App and implement useLocalStorage.

## 2026-12-14 — Generic useLocalStorage hook

- **Did:** Chose a generic custom hook for LocalStorage persistence.
- **Options considered:** A generic hook vs a hook specialized for saved locations.
- **Decision & justification:** Chose a generic hook because I think reusable hooks are simpler and suitable for this task.
- **Concepts explained:** Custom hooks, TypeScript generics, LocalStorage.
- **TODO:** Define hook API and implement persistence.

## 2026-12-14 — useLocalStorage API design

- **Did:** Selected the API for the generic useLocalStorage hook.
- **Options considered:** A state-like hook returning value and setter vs a reducer-integrated hook.
- **Decision & justification:** Chose option A because it is simpler and easier to understand.
- **Concepts explained:** Custom hooks, generics, state setters, LocalStorage.
- **TODO:** Implement and test generic LocalStorage persistence.

## 2026-12-14 — useLocalStorage implementation and tests

- **Did:** Implemented a generic useLocalStorage hook and four tests for initial values, reading, updating and invalid JSON.
- **Options considered:** Generic hook vs specialized hook; state-like API vs reducer-integrated API.
- **Decision & justification:** Chose a generic hook with a state-like API because it is simpler and easier to understand.
- **Concepts explained:** Custom hooks, TypeScript generics, lazy initialization, useEffect, JSON serialization.
- **TODO:** Integrate LocalStorage persistence with the saved locations reducer.

## 2026-12-14 — Reducer and LocalStorage integration

- **Did:** Chose the integration approach for useReducer and useLocalStorage.
- **Options considered:** Keep the existing state-like hook and synchronize it with the reducer, or redesign the hook to integrate directly with useReducer.
- **Decision & justification:** Chose the existing hook API because I do not want to rewrite an already implemented and tested hook.
- **Concepts explained:** State synchronization, reducer initialization, useEffect.
- **TODO:** Connect saved locations state to App.

## 2026-12-14 — Saved locations integration completed

- **Did:** Connected useReducer and useLocalStorage in App.tsx.
- **Options considered:** State-like LocalStorage hook synchronization vs reducer-integrated persistence.
- **Decision & justification:** Kept the existing tested hook and synchronized it with reducer state.
- **Concepts explained:** State initialization, useReducer, useEffect, LocalStorage synchronization.
- **TODO:** Implement city search and weather fetching.

## 2026-12-14 — Fetch request cancellation

- **Did:** Selected the request cancellation strategy.
- **Options considered:** AbortController vs ignoring stale responses.
- **Decision & justification:** Chose AbortController because unnecessary requests should be cancelled instead of continuing to execute.
- **Concepts explained:** AbortController, AbortSignal, effect cleanup.
- **TODO:** Pass AbortSignal to weather service requests.

## 2026-12-14 — Weather temperature units

- **Did:** Selected the temperature conversion strategy.
- **Options considered:** Request selected units from API vs always requesting Celsius and converting in the UI.
- **Decision & justification:** Chose Celsius from API and local Fahrenheit conversion because the selected units should not affect API requests.
- **Concepts explained:** Temperature conversion, data normalization.
- **TODO:** Implement weather API service.

## 2026-12-14 — Geocoding error handling

- **Did:** Selected the error handling strategy for city search.
- **Options considered:** Return null or throw an Error when a city is not found.
- **Decision & justification:** Chose to throw an Error because an explicit error is clearer for the user and allows centralized error handling.
- **Concepts explained:** JavaScript Error, throw, try/catch, Promise rejection.
- **TODO:** Implement city search and weather fetching functions.

## 2026-12-14 — Separate search results from saved locations

- **Did:** Decided to keep the current weather search result separate from saved locations.
- **Options considered:** A — automatically save every searched city; B — display the search result separately and let the user save it manually.
- **Decision & justification:** Chose B because searching should not automatically clutter the saved locations list. Users should explicitly decide which cities to save.
- **Concepts explained:** Separation of temporary UI state and persistent application state.
- **TODO:** Integrate weather API with App, display current search result, implement manual saving.

## 2026-12-14 — Complete weather search and saved locations

- **Did:** Integrated Open-Meteo weather search, loading and error states, AbortController, temperature conversion, manual location saving, LocalStorage persistence, saved locations display and removal. Added App integration tests.
- **Options considered:** Separate search results from saved locations or automatically save every search.
- **Decision & justification:** Kept search results separate and implemented manual saving to avoid cluttering saved locations.
- **Concepts explained:** React useEffect, useReducer, custom hooks, asynchronous requests, AbortController, LocalStorage and integration testing.
- **TODO:** Implement individual weather refresh, Error Boundary, refactor long components and tests, resolve Oxlint warnings, deploy the application.

## 2026-12-15 — Per-location refresh orchestration

- **Did:** Selected a centralized useEffect in App to manage weather refreshes for saved locations.
- **Options considered:** A — one central effect in App; B — a separate effect in each saved-location component.
- **Decision & justification:** Chose A because the application already manages saved locations centrally, and I want to avoid adding unnecessary components.
- **Concepts explained:** Effect dependencies, reducer-driven state transitions, per-item fetch lifecycle.
- **TODO:** Implement individual weather refresh with request cancellation and tests.

## 2026-12-15 — Independent weather refresh requests

- **Did:** Selected independent parallel weather requests for saved locations.
- **Options considered:** A — independent requests tracked with useRef and Map; B — sequential requests with only one active request.
- **Decision & justification:** Chose A because each location can refresh independently, requests can be tested separately, and cancelling one request does not interrupt others.
- **Concepts explained:** useRef, Map, AbortController, request cancellation, asynchronous effects.
- **TODO:** Implement independent refresh requests, cancellation and tests.

## 2026-12-15 — Independent saved location refresh

- **Did:** Implemented independent weather refresh for saved locations, request cancellation and error handling.
- **Options considered:** Centralized useEffect with independent AbortControllers or separate components per location.
- **Decision & justification:** Used centralized orchestration with useRef and Map to manage requests independently.
- **Concepts explained:** useEffect, useRef, Map, AbortController, Promise, async request lifecycle.
- **TODO:** Implement Error Boundary, finish deployment and final documentation.
- **Tests:** 29 tests passing.

## 2026-12-15 — Error Boundary scope

- **Did:** Selected the Dashboard area as the Error Boundary scope.
- **Options considered:** A — protect the Dashboard; B — protect the entire application.
- **Decision & justification:** Chose A because an error in the weather dashboard should not unnecessarily replace the entire application interface.
- **Concepts explained:** React Error Boundary, class components, error handling, componentDidCatch.
- **TODO:** Implement fallback UI, error logging and an error-trigger test.

## 2026-12-15 — Error Boundary fallback behavior

- **Did:** Selected a fallback screen with a Reload page button.
- **Options considered:** A — Try again with boundary state reset; B — reload the page.
- **Decision & justification:** Chose B because it is simpler to implement and provides a straightforward recovery mechanism.
- **Concepts explained:** Error Boundary fallback UI, page reload, error recovery.
- **TODO:** Implement class Error Boundary, error logging and error-trigger test.

## 2026-12-15 — Minimal light dashboard design

- **Did:** Selected a simple light design for the weather dashboard.
- **Options considered:** A — light minimalism; B — dark minimalism.
- **Decision & justification:** Chose A because it is clean, readable and requires no unnecessary visual complexity.
- **Concepts explained:** CSS layout, spacing, cards, responsive design.
- **TODO:** Apply basic styling, remove AI assistant instructions from the page and preserve all existing functionality.

## 2026-12-15 — App responsibilities refactoring

- **Did:** Selected to split App responsibilities into custom hooks and UI components.
- **Options considered:** A — proper refactoring; B — ESLint suppression.
- **Decision & justification:** Chose A to improve code organization, maintainability and testability.
- **Concepts explained:** Custom hooks, component composition, separation of concerns.
- **TODO:** Extract saved locations logic, weather search logic and UI components.

## 2026-12-15 — GitHub Pages deployment

- **Did:** Selected GitHub Pages for deploying the Weather Dashboard.
- **Options considered:** GitHub Pages with GitHub Actions, Netlify, Vercel.
- **Decision & justification:** [Напиши здесь своими словами, почему выбрал GitHub Pages.]
- **Concepts explained:** Vite base path, GitHub Actions workflow, production build, GitHub Pages deployment.
- **TODO:** Configure automatic deployment and verify the published application.
