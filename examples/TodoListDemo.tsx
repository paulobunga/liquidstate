import { render } from 'solid-js/web';
import { createLiquidStore } from '../src/liquidstate';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

interface TodoState {
  todos: Todo[];
  filter: 'all' | 'active' | 'completed';
  newTodoText: string;
  addTodo: () => void;
  toggleTodo: (id: number) => void;
  deleteTodo: (id: number) => void;
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
  setNewTodoText: (text: string) => void;
  clearCompleted: () => void;
  getFilteredTodos: () => Todo[];
  getStats: () => { total: number; active: number; completed: number };
}

const todoStore = createLiquidStore<TodoState>((set, get) => ({
  todos: [],
  filter: 'all',
  newTodoText: '',
  
  addTodo: () => {
    const state = get();
    if (state.newTodoText.trim()) {
      const newTodo: Todo = {
        id: Date.now(),
        text: state.newTodoText.trim(),
        completed: false,
        createdAt: new Date()
      };
      set({
        todos: [...state.todos, newTodo],
        newTodoText: ''
      });
    }
  },
  
  toggleTodo: (id: number) => {
    const state = get();
    set({
      todos: state.todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    });
  },
  
  deleteTodo: (id: number) => {
    const state = get();
    set({
      todos: state.todos.filter(todo => todo.id !== id)
    });
  },
  
  setFilter: (filter: 'all' | 'active' | 'completed') => {
    set({ filter });
  },
  
  setNewTodoText: (text: string) => {
    set({ newTodoText: text });
  },
  
  clearCompleted: () => {
    const state = get();
    set({
      todos: state.todos.filter(todo => !todo.completed)
    });
  },
  
  getFilteredTodos: () => {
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
  
  getStats: () => {
    const state = get();
    return {
      total: state.todos.length,
      active: state.todos.filter(todo => !todo.completed).length,
      completed: state.todos.filter(todo => todo.completed).length
    };
  }
}));

const TodoItem = (props: { todo: Todo }) => {
  const { todo } = props;
  return (
    <div class={`flex items-center p-3 border-b border-gray-200 transition-colors duration-200 ${
      todo.completed ? 'bg-green-50' : 'bg-white'
    }`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => todoStore.toggleTodo(todo.id)}
        class="mr-3 w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
      />
      <span class={`flex-1 transition-all duration-200 ${
        todo.completed 
          ? 'line-through text-gray-600' 
          : 'text-gray-800'
      }`}>
        {todo.text}
      </span>
      <button
        onClick={() => todoStore.deleteTodo(todo.id)}
        class="btn-danger text-sm px-3 py-1"
      >
        Delete
      </button>
    </div>
  );
};

const TodoList = () => {
  const stats = todoStore.getStats();
  const filteredTodos = todoStore.getFilteredTodos();
  
  return (
    <div class="font-sans max-w-2xl mx-auto p-4 bg-gray-50 rounded-xl shadow-lg">
      <h2 class="text-gray-800 text-center mb-4 text-2xl font-bold">
        📝 Todo List
      </h2>
      
      {/* Add Todo Form */}
      <div class="mb-4">
        <div class="flex gap-2">
          <input
            type="text"
            value={todoStore.newTodoText}
            onInput={(e) => todoStore.setNewTodoText(e.currentTarget.value)}
            placeholder="Add a new todo..."
            class="input-field flex-1"
            onKeyPress={(e) => e.key === 'Enter' && todoStore.addTodo()}
          />
          <button
            onClick={todoStore.addTodo}
            class="btn-secondary px-4"
          >
            Add
          </button>
        </div>
      </div>
      
      {/* Filter Buttons */}
      <div class="mb-4 flex gap-2">
        {(['all', 'active', 'completed'] as const).map(filter => (
          <button
            key={filter}
            onClick={() => todoStore.setFilter(filter)}
            class={`px-4 py-2 rounded-lg font-medium transition-all duration-200 capitalize ${
              todoStore.filter === filter 
                ? 'bg-primary-500 text-white shadow-md' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>
      
      {/* Stats */}
      <div class="mb-4 p-3 bg-blue-50 rounded-lg text-sm">
        <span class="text-gray-700">
          Total: <span class="font-semibold text-gray-900">{stats.total}</span> | 
          Active: <span class="font-semibold text-blue-600">{stats.active}</span> | 
          Completed: <span class="font-semibold text-green-600">{stats.completed}</span>
        </span>
        {stats.completed > 0 && (
          <button
            onClick={todoStore.clearCompleted}
            class="btn-accent text-sm px-3 py-1 ml-4"
          >
            Clear Completed
          </button>
        )}
      </div>
      
      {/* Todo List */}
      <div class="bg-white rounded-lg overflow-hidden border border-gray-300">
        {filteredTodos.length === 0 ? (
          <div class="p-8 text-center text-gray-600 italic">
            {todoStore.filter === 'all' ? 'No todos yet!' : 
             todoStore.filter === 'active' ? 'No active todos!' : 
             'No completed todos!'}
          </div>
        ) : (
          filteredTodos.map(todo => <TodoItem todo={todo} />)
        )}
      </div>
    </div>
  );
};

render(() => <TodoList />, document.getElementById('root') as HTMLElement);
