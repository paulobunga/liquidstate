# 🚀 Quick Start Guide

Get up and running with Liquidstate in 5 minutes!

## 1. Installation

```bash
npm install liquidstate
```

## 2. Basic Setup

```tsx
import { createLiquidStore } from 'liquidstate';

// Create your first store
const counterStore = createLiquidStore((set, get) => ({
  count: 0,
  increment: () => set(state => ({ count: state.count + 1 })),
  decrement: () => set(state => ({ count: state.count - 1 })),
}));

// Use in your component
function Counter() {
  return (
    <div>
      <h1>Count: {counterStore.count}</h1>
      <button onClick={counterStore.increment}>+</button>
      <button onClick={counterStore.decrement}>-</button>
    </div>
  );
}
```

## 3. Run Examples

```bash
# Clone and setup
git clone <your-repo>
cd liquidstate
npm install

# Start development server
npm run dev

# Open in browser
# http://localhost:3002/ - Counter Demo
# http://localhost:3002/examples.html - All Examples
```

## 4. Key Concepts

### Store Creation
```tsx
const store = createLiquidStore((set, get) => ({
  // State
  data: initialValue,
  
  // Actions
  updateData: (newValue) => set({ data: newValue }),
}));
```

### State Updates
```tsx
// Direct update
set({ count: 5 });

// Function update
set(state => ({ count: state.count + 1 }));
```

### TypeScript Support
```tsx
interface MyState {
  value: number;
  setValue: (value: number) => void;
}

const store = createLiquidStore<MyState>((set, get) => ({
  value: 0,
  setValue: (value) => set({ value }),
}));
```

## 5. Common Patterns

### Form Handling
```tsx
const formStore = createLiquidStore((set, get) => ({
  values: {},
  setValue: (field, value) => set(state => ({
    values: { ...state.values, [field]: value }
  })),
}));
```

### Async Operations
```tsx
const dataStore = createLiquidStore((set, get) => ({
  data: null,
  loading: false,
  fetchData: async () => {
    set({ loading: true });
    const data = await fetch('/api/data').then(r => r.json());
    set({ data, loading: false });
  },
}));
```

### Computed Values
```tsx
const todoStore = createLiquidStore((set, get) => ({
  todos: [],
  filter: 'all',
  get filteredTodos() {
    const state = get();
    return state.todos.filter(todo => 
      state.filter === 'all' || 
      todo.status === state.filter
    );
  },
}));
```

## 6. Next Steps

- 📖 Read the [User Guide](./USER_GUIDE.md) for detailed documentation
- 🎯 Check out the [examples](./examples/) for real-world use cases
- 🛠️ Explore the [API Reference](./README.md#api-reference)

## 7. Need Help?

- 🐛 Found a bug? [Open an issue](https://github.com/paulobunga/liquidstate/issues)
- 💡 Have a question? [Start a discussion](https://github.com/paulobunga/liquidstate/discussions)
- 📚 Check the [troubleshooting guide](./USER_GUIDE.md#troubleshooting)

## 💖 Support the Project

If you find Liquidstate helpful and would like to support its development, consider making a donation:

[![Donate with PayPal](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/obunga256)

Your support helps maintain and improve this project for the SolidJS community!

---

**You're all set!** Start building amazing SolidJS applications with Liquidstate! 🎉

Made with ❤️ by [Paul Obunga](https://github.com/paulobunga)
