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
