import { createStore, Store } from 'solid-js/store';
type StateObject = Record<string, any>;
type SetState<T> = (partial: Partial<T> | ((state: T) => Partial<T>)) => void;
type GetState<T> = () => T;
type StoreInitializer<T extends StateObject> = (set: SetState<T>, get: GetState<T>) => T;
export function createLiquidStore<T extends StateObject>(initializer: StoreInitializer<T>): Store<T> {
  const [store, setStore] = createStore<T>({} as T);
  const set: SetState<T> = (partial) => {
    if (typeof partial === 'function') {
      const next = (partial as (state: T) => Partial<T>)(store);
      setStore(next as any);
    } else setStore(partial as any);
  };
  const get: GetState<T> = () => store;
  const initial = initializer(set, get);
  setStore(initial);
  return store;
}
