import { describe, it, expect } from 'vitest';
import { createLiquidStore } from '../src/liquidstate';
describe('liquidstate', () => {
  it('initializes correctly', () => {
    const store = createLiquidStore((set, get) => ({ count: 0, inc: () => set({ count: get().count + 1 }) }));
    expect(store.count).toBe(0);
  });
  it('updates state', () => {
    const store = createLiquidStore((set) => ({ count: 1, setCount: (v:number)=>set({count:v}) }));
    store.setCount(5);
    expect(store.count).toBe(5);
  });
});
