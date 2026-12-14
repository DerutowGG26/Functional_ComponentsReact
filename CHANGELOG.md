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
