import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns initialValue when key is not in localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', [] as string[]));

    expect(result.current[0]).toEqual([]);
  });

  it('reads existing value from localStorage', () => {
    localStorage.setItem('test-key', JSON.stringify(['Warsaw', 'London']));

    const { result } = renderHook(() => useLocalStorage('test-key', [] as string[]));

    expect(result.current[0]).toEqual(['Warsaw', 'London']);
  });

  it('updates state and writes new value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', [] as string[]));

    act(() => {
      result.current[1](['Warsaw']);
    });

    expect(result.current[0]).toEqual(['Warsaw']);
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify(['Warsaw']));
  });

  it('falls back to initialValue when localStorage contains invalid JSON', () => {
    localStorage.setItem('test-key', '{invalid-json');

    const { result } = renderHook(() => useLocalStorage('test-key', [] as string[]));

    expect(result.current[0]).toEqual([]);
  });
});
