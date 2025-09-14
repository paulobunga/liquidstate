# 📖 Liquidstate User Guide

A comprehensive guide to using Liquidstate for state management in SolidJS applications.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Basic Concepts](#basic-concepts)
3. [Store Creation](#store-creation)
4. [State Updates](#state-updates)
5. [Advanced Patterns](#advanced-patterns)
6. [Best Practices](#best-practices)
7. [Common Use Cases](#common-use-cases)
8. [Troubleshooting](#troubleshooting)

## Getting Started

### Installation

```bash
npm install liquidstate
```

### Your First Store

```tsx
import { createLiquidStore } from 'liquidstate';

// Create a simple counter store
const counterStore = createLiquidStore((set, get) => ({
  count: 0,
  increment: () => set(state => ({ count: state.count + 1 })),
  decrement: () => set(state => ({ count: state.count - 1 })),
}));

// Use in your component
function Counter() {
  return (
    <div>
      <p>Count: {counterStore.count}</p>
      <button onClick={counterStore.increment}>+</button>
      <button onClick={counterStore.decrement}>-</button>
    </div>
  );
}
```

## Basic Concepts

### Store
A store is a reactive container that holds your application state and provides methods to update it.

### State
The data stored in your store. Can be any JavaScript object.

### Actions
Functions that modify the state. They receive `set` and `get` functions as parameters.

### Reactivity
SolidJS automatically re-renders components when the store state changes.

## Store Creation

### Basic Store

```tsx
const store = createLiquidStore((set, get) => ({
  // Initial state
  name: 'John',
  age: 25,
  
  // Actions
  setName: (name: string) => set({ name }),
  setAge: (age: number) => set({ age }),
}));
```

### With TypeScript

```tsx
interface UserState {
  name: string;
  age: number;
  setName: (name: string) => void;
  setAge: (age: number) => void;
}

const userStore = createLiquidStore<UserState>((set, get) => ({
  name: 'John',
  age: 25,
  setName: (name: string) => set({ name }),
  setAge: (age: number) => set({ age }),
}));
```

### Complex State

```tsx
interface AppState {
  user: {
    id: string;
    name: string;
    email: string;
  };
  settings: {
    theme: 'light' | 'dark';
    notifications: boolean;
  };
  updateUser: (user: Partial<AppState['user']>) => void;
  updateSettings: (settings: Partial<AppState['settings']>) => void;
}

const appStore = createLiquidStore<AppState>((set, get) => ({
  user: {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
  },
  settings: {
    theme: 'light',
    notifications: true,
  },
  updateUser: (user) => set(state => ({ 
    user: { ...state.user, ...user } 
  })),
  updateSettings: (settings) => set(state => ({ 
    settings: { ...state.settings, ...settings } 
  })),
}));
```

## State Updates

### Direct Updates

```tsx
// Update specific properties
set({ count: 5 });

// Update multiple properties
set({ count: 5, name: 'Alice' });
```

### Function-based Updates

```tsx
// Access current state
set(state => ({ count: state.count + 1 }));

// Complex updates
set(state => ({
  items: [...state.items, newItem],
  total: state.items.length + 1,
}));
```

### Partial Updates

```tsx
// Only update what you need
set({ name: 'Bob' }); // Other properties remain unchanged
```

## Advanced Patterns

### Computed Values

```tsx
const todoStore = createLiquidStore((set, get) => ({
  todos: [],
  filter: 'all',
  
  // Computed getter
  get filteredTodos() {
    const state = get();
    switch (state.filter) {
      case 'active':
        return state.todos.filter(todo => !todo.completed);
      case 'completed':
        return state.todos.filter(todo => todo.completed);
      default:
        return state.todos;
    }
  },
  
  setFilter: (filter: string) => set({ filter }),
}));
```

### Async Actions

```tsx
const userStore = createLiquidStore((set, get) => ({
  user: null,
  loading: false,
  error: null,
  
  fetchUser: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const user = await fetch(`/api/users/${id}`).then(r => r.json());
      set({ user, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
}));
```

### Middleware Pattern

```tsx
const createLogger = (store) => {
  const originalSet = store.set;
  store.set = (partial) => {
    console.log('State update:', partial);
    return originalSet(partial);
  };
  return store;
};

const store = createLiquidStore((set, get) => ({
  count: 0,
  increment: () => set(state => ({ count: state.count + 1 })),
}));

// Apply middleware
createLogger(store);
```

### Persistence

```tsx
const createPersistedStore = (key: string, store: any) => {
  // Load from localStorage
  const saved = localStorage.getItem(key);
  if (saved) {
    const parsed = JSON.parse(saved);
    store.set(parsed);
  }
  
  // Save on every change
  const originalSet = store.set;
  store.set = (partial) => {
    const result = originalSet(partial);
    localStorage.setItem(key, JSON.stringify(store.get()));
    return result;
  };
  
  return store;
};

const persistedStore = createPersistedStore('my-store', store);
```

## Best Practices

### 1. Keep Stores Focused

```tsx
// ✅ Good: Focused store
const userStore = createLiquidStore((set, get) => ({
  user: null,
  login: (credentials) => { /* ... */ },
  logout: () => set({ user: null }),
}));

// ❌ Avoid: Mixed concerns
const appStore = createLiquidStore((set, get) => ({
  user: null,
  todos: [],
  settings: {},
  // Too many responsibilities
}));
```

### 2. Use TypeScript

```tsx
// ✅ Good: Type-safe
interface TodoState {
  todos: Todo[];
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
}

const todoStore = createLiquidStore<TodoState>((set, get) => ({
  // Implementation
}));
```

### 3. Immutable Updates

```tsx
// ✅ Good: Immutable
set(state => ({
  todos: [...state.todos, newTodo],
}));

// ❌ Avoid: Mutating state
set(state => {
  state.todos.push(newTodo); // Don't do this
  return state;
});
```

### 4. Extract Complex Logic

```tsx
// ✅ Good: Extracted logic
const validateUser = (user: User) => {
  return user.email.includes('@') && user.name.length > 0;
};

const userStore = createLiquidStore((set, get) => ({
  user: null,
  setUser: (user: User) => {
    if (validateUser(user)) {
      set({ user });
    }
  },
}));
```

## Common Use Cases

### Form Management

```tsx
const formStore = createLiquidStore((set, get) => ({
  values: {},
  errors: {},
  touched: {},
  
  setValue: (field: string, value: any) => set(state => ({
    values: { ...state.values, [field]: value },
    errors: { ...state.errors, [field]: null },
  })),
  
  setError: (field: string, error: string) => set(state => ({
    errors: { ...state.errors, [field]: error },
  })),
  
  setTouched: (field: string) => set(state => ({
    touched: { ...state.touched, [field]: true },
  })),
  
  reset: () => set({ values: {}, errors: {}, touched: {} }),
}));
```

### Shopping Cart

```tsx
const cartStore = createLiquidStore((set, get) => ({
  items: [],
  
  addItem: (product: Product) => {
    const state = get();
    const existingItem = state.items.find(item => item.id === product.id);
    
    if (existingItem) {
      set({
        items: state.items.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      });
    } else {
      set({
        items: [...state.items, { ...product, quantity: 1 }],
      });
    }
  },
  
  removeItem: (id: string) => set(state => ({
    items: state.items.filter(item => item.id !== id),
  })),
  
  updateQuantity: (id: string, quantity: number) => set(state => ({
    items: state.items.map(item =>
      item.id === id ? { ...item, quantity } : item
    ),
  })),
  
  get total() {
    return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
}));
```

### Theme Management

```tsx
const themeStore = createLiquidStore((set, get) => ({
  theme: 'light',
  colors: {
    light: { primary: '#000', secondary: '#666' },
    dark: { primary: '#fff', secondary: '#ccc' },
  },
  
  toggleTheme: () => set(state => ({
    theme: state.theme === 'light' ? 'dark' : 'light',
  })),
  
  setTheme: (theme: 'light' | 'dark') => set({ theme }),
  
  get currentColors() {
    return get().colors[get().theme];
  },
}));
```

## Troubleshooting

### Common Issues

#### 1. State Not Updating

**Problem**: Component doesn't re-render when state changes.

**Solution**: Make sure you're accessing store properties directly, not through variables.

```tsx
// ✅ Good
function Component() {
  return <div>{store.count}</div>;
}

// ❌ Bad
function Component() {
  const count = store.count; // This breaks reactivity
  return <div>{count}</div>;
}
```

#### 2. TypeScript Errors

**Problem**: Type errors when using the store.

**Solution**: Define proper interfaces and use them with `createLiquidStore`.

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

#### 3. Performance Issues

**Problem**: Too many re-renders or slow updates.

**Solution**: Use computed values and avoid unnecessary state updates.

```tsx
// ✅ Good: Computed value
const store = createLiquidStore((set, get) => ({
  items: [],
  get filteredItems() {
    return get().items.filter(item => item.active);
  },
}));

// ❌ Bad: Storing computed values
const store = createLiquidStore((set, get) => ({
  items: [],
  filteredItems: [], // This will cause unnecessary updates
}));
```

### Debugging Tips

1. **Use console.log**: Add logging to your actions to see when they're called.

```tsx
const store = createLiquidStore((set, get) => ({
  count: 0,
  increment: () => {
    console.log('Incrementing count');
    set(state => ({ count: state.count + 1 }));
  },
}));
```

2. **Check state values**: Use the `get()` function to inspect current state.

```tsx
const store = createLiquidStore((set, get) => ({
  count: 0,
  debug: () => {
    console.log('Current state:', get());
  },
}));
```

3. **Use SolidJS DevTools**: Install SolidJS DevTools for better debugging experience.

## Examples

Check out the [examples directory](./examples/) for complete, working examples:

- [Counter Demo](./examples/CounterDemo.tsx) - Basic counter with advanced features
- [Todo List](./examples/TodoListDemo.tsx) - CRUD operations and filtering
- [User Profile](./examples/UserProfileDemo.tsx) - Form handling and validation
- [Shopping Cart](./examples/ShoppingCartDemo.tsx) - Complex state management
- [Theme Toggle](./examples/ThemeToggleDemo.tsx) - Persistent state and customization

## Need Help?

- Check the [API Reference](./README.md#api-reference)
- Look at the [examples](./examples/)
- Open an issue on [GitHub](https://github.com/paulobunga/liquidstate/issues)
- Review this user guide

## 💖 Support the Project

If you find Liquidstate helpful and would like to support its development, consider making a donation:

[![Donate with PayPal](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/obunga256)

Your support helps maintain and improve this project for the SolidJS community!

---

Happy coding with Liquidstate! 🧊

Made with ❤️ by [Paul Obunga](https://github.com/paulobunga)
