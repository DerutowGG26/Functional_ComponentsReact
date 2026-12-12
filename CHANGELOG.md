# Decision log — Weather Dashboard (Task 1)

## 2026-12-12 — Saved locations state management

- **Did:** Compared `useState` and `useReducer` for managing saved locations.
- **Options considered:** `useState` and `useReducer`. Considered collection updates, individual fetch lifecycle and isolated testing. Read `docs/hooks.md` — Basic Hooks and Advanced Hooks.
- **Decision & justification:** Chose `useReducer` because it will be easier to manage weather data for multiple saved cities.
- **Concepts explained:** Reducer, state, actions, dispatch, pure functions, per-item loading lifecycle.
- **TODO:** Define reducer actions and state transitions.
