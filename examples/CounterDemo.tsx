import { render } from 'solid-js/web';
import { createLiquidStore } from '../src/liquidstate';

interface CounterState {
  count: number;
  name: string;
  step: number;
  history: number[];
  isAnimating: boolean;
  
  // Actions
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  double: () => void;
  setStep: (step: number) => void;
  setName: (name: string) => void;
  undo: () => void;
  canUndo: () => boolean;
  getCountColor: () => string;
  getCountEmoji: () => string;
}

const counterStore = createLiquidStore<CounterState>((set, get) => ({
  count: 0,
  name: 'SolidJS User',
  step: 1,
  history: [0],
  isAnimating: false,
  
  increment: () => {
    const state = get();
    const newCount = state.count + state.step;
    set({
      count: newCount,
      history: [...state.history, newCount],
      isAnimating: true
    });
    setTimeout(() => set({ isAnimating: false }), 300);
  },
  
  decrement: () => {
    const state = get();
    const newCount = state.count - state.step;
    set({
      count: newCount,
      history: [...state.history, newCount],
      isAnimating: true
    });
    setTimeout(() => set({ isAnimating: false }), 300);
  },
  
  reset: () => {
    const state = get();
    set({
      count: 0,
      history: [...state.history, 0],
      isAnimating: true
    });
    setTimeout(() => set({ isAnimating: false }), 300);
  },
  
  double: () => {
    const state = get();
    const newCount = state.count * 2;
    set({
      count: newCount,
      history: [...state.history, newCount],
      isAnimating: true
    });
    setTimeout(() => set({ isAnimating: false }), 300);
  },
  
  setStep: (step: number) => {
    set({ step: Math.max(1, Math.min(100, step)) });
  },
  
  setName: (name: string) => {
    set({ name: name.trim() || 'Anonymous User' });
  },
  
  undo: () => {
    const state = get();
    if (state.history.length > 1) {
      const newHistory = state.history.slice(0, -1);
      set({
        count: newHistory[newHistory.length - 1],
        history: newHistory,
        isAnimating: true
      });
      setTimeout(() => set({ isAnimating: false }), 300);
    }
  },
  
  canUndo: () => {
    return get().history.length > 1;
  },
  
  getCountColor: () => {
    const count = get().count;
    if (count === 0) return '#666';
    if (count > 0) return '#4CAF50';
    return '#f44336';
  },
  
  getCountEmoji: () => {
    const count = get().count;
    if (count === 0) return '😐';
    if (count > 0) return '😊';
    return '😞';
  }
}));

const Counter = () => {
  const countColor = counterStore.getCountColor();
  const countEmoji = counterStore.getCountEmoji();
  
  return (
    <div class="font-sans max-w-lg mx-auto p-8 bg-gray-50 rounded-2xl shadow-2xl text-center">
      <h1 class="text-gray-800 mb-2 text-3xl font-bold">
        🎯 Enhanced Counter
      </h1>
      
      <h2 class="text-gray-600 mb-8 text-xl font-normal">
        {counterStore.name}'s Counter
      </h2>
      
      {/* Name Input */}
      <div class="mb-6">
        <label class="block mb-2 font-bold text-gray-800">
          Your Name:
        </label>
        <input
          type="text"
          value={counterStore.name}
          onInput={(e) => counterStore.setName(e.currentTarget.value)}
          class="input-field w-48 text-center"
        />
      </div>
      
      {/* Step Control */}
      <div class="mb-6">
        <label class="block mb-2 font-bold text-gray-800">
          Step Size: {counterStore.step}
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={counterStore.step}
          onInput={(e) => counterStore.setStep(parseInt(e.currentTarget.value))}
          class="w-48 mb-2"
        />
      </div>
      
      {/* Count Display */}
      <div class={`card mb-8 border-2 transition-all duration-300 ${
        counterStore.isAnimating ? 'scale-105' : 'scale-100'
      }`}>
        <div class="text-6xl mb-2 transition-all duration-300">
          {countEmoji}
        </div>
        <div class="text-5xl font-bold mb-2 transition-all duration-300" style={{ color: countColor }}>
          {counterStore.count}
        </div>
        <div class="text-base text-gray-600 italic">
          {counterStore.count === 0 ? 'Starting point' :
           counterStore.count > 0 ? 'Positive vibes!' :
           'Going negative...'}
        </div>
      </div>
      
      {/* Action Buttons */}
      <div class="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={counterStore.decrement}
          class="btn-danger text-lg py-4 hover:-translate-y-1 hover:shadow-xl"
        >
          -{counterStore.step}
        </button>
        
        <button
          onClick={counterStore.increment}
          class="btn-secondary text-lg py-4 hover:-translate-y-1 hover:shadow-xl"
        >
          +{counterStore.step}
        </button>
      </div>
      
      {/* Special Actions */}
      <div class="flex gap-4 justify-center mb-6">
        <button
          onClick={counterStore.double}
          class="btn-accent px-6 py-3"
        >
          ×2 Double
        </button>
        
        <button
          onClick={counterStore.reset}
          class="bg-gray-500 hover:bg-gray-600 text-white font-bold px-6 py-3 rounded-lg transition-all duration-200"
        >
          🔄 Reset
        </button>
        
        <button
          onClick={counterStore.undo}
          disabled={!counterStore.canUndo()}
          class={`px-6 py-3 rounded-lg font-bold transition-all duration-200 ${
            counterStore.canUndo() 
              ? 'btn-primary cursor-pointer' 
              : 'bg-gray-300 text-white cursor-not-allowed'
          }`}
        >
          ↶ Undo
        </button>
      </div>
      
      {/* History */}
      <div class="card">
        <h3 class="mb-2 text-gray-800 text-base">
          History ({counterStore.history.length} steps):
        </h3>
        <div class="flex flex-wrap gap-1 justify-center max-h-24 overflow-y-auto">
          {counterStore.history.slice(-10).map((value, index) => (
            <span
              key={index}
              class={`px-2 py-1 rounded text-xs ${
                value === counterStore.count 
                  ? 'bg-secondary-500 text-white font-bold' 
                  : 'bg-gray-200 text-gray-800'
              }`}
            >
              {value}
            </span>
          ))}
          {counterStore.history.length > 10 && (
            <span class="text-gray-600 text-xs italic">
              ...{counterStore.history.length - 10} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

render(() => <Counter />, document.getElementById('root') as HTMLElement);
