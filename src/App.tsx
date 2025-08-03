import React, { useState, useEffect } from 'react';
import TodoItem from './components/TodoList';
import Weather from './components/Weather';
import type { Todo, FilterType } from './types';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load todos from localStorage on component mount
  useEffect(() => {
    const savedTodos: string | null = localStorage.getItem('todos');
    if (savedTodos) {
      try {
        const parsedTodos: Todo[] = JSON.parse(savedTodos);
        setTodos(parsedTodos);
      } catch (error) {
        console.error('Error loading todos from localStorage:', error);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save todos to localStorage whenever todos change (but only after initial load)
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('todos', JSON.stringify(todos));
    }
  }, [todos, isLoaded]);

  const addTodo = (): void => {
    if (inputValue.trim() === '') return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const toggleTodo = (id: string): void => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string): void => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  // Sort todos: incomplete first, then completed
  const sortedTodos: Todo[] = [...todos].sort((a, b) => {
    if (a.completed === b.completed) {
      return b.createdAt - a.createdAt; // Most recent first within same completion status
    }
    return a.completed ? 1 : -1; // Incomplete tasks first
  });

  // Filter todos based on current filter
  const filteredTodos: Todo[] = sortedTodos.filter(todo => {
    switch (filter) {
      case 'active':
        return !todo.completed;
      case 'completed':
        return todo.completed;
      default:
        return true;
    }
  });

  const activeTodoCount: number = todos.filter(todo => !todo.completed).length;
  const completedTodoCount: number = todos.filter(todo => todo.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              ✨ Todo & Weather
            </h1>
            <p className="text-gray-600">Stay organized and weather-aware</p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Weather Component */}
            <div className="lg:col-span-1">
              <Weather />
            </div>

            {/* Todo Section */}
            <div className="lg:col-span-2">
              {/* Todo Input */}
              <div className="bg-white rounded-xl shadow-sm p-8 mb-8 border border-gray-100">
                <div className="flex flex-col gap-5">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Add a new task..."
                    className="w-full px-5 py-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-700 placeholder-gray-400 text-base"
                  />
                  <div className="flex justify-between items-center">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          filter === 'all'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        All ({todos.length})
                      </button>
                      <button
                        onClick={() => setFilter('active')}
                        className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          filter === 'active'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        Active ({activeTodoCount})
                      </button>
                      <button
                        onClick={() => setFilter('completed')}
                        className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          filter === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        Done ({completedTodoCount})
                      </button>
                    </div>
                    <button
                      onClick={addTodo}
                      disabled={!inputValue.trim()}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-base"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Todo List */}
          <div className="max-w-4xl mx-auto">
            {filteredTodos.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-6xl mb-6">
                  {filter === 'all' && '📝'}
                  {filter === 'active' && '🎯'}
                  {filter === 'completed' && '🎉'}
                </div>
                <h3 className="text-xl font-medium text-gray-900 mb-3">
                  {filter === 'all' && 'No tasks yet'}
                  {filter === 'active' && 'No active tasks'}
                  {filter === 'completed' && 'No completed tasks yet'}
                </h3>
                <p className="text-gray-500 text-base">
                  {filter === 'all' && 'Add your first task above to get started!'}
                  {filter === 'active' && 'Great job! All tasks are completed.'}
                  {filter === 'completed' && 'Complete some tasks to see them here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTodos.map(todo => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          {todos.length > 0 && (
            <div className="mt-8">
              <div className="flex justify-center">
                {filter === 'all' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
                    {/* Remaining Tasks */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
                      <div className="flex items-center justify-center mb-2">
                        <div className="w-3 h-3 bg-orange-400 rounded-full mr-2"></div>
                        <span className="text-sm font-medium text-gray-600">Remaining</span>
                      </div>
                      <div className="text-2xl font-bold text-orange-600">{activeTodoCount}</div>
                      <div className="text-xs text-gray-500">
                        {activeTodoCount === 1 ? 'task' : 'tasks'} left
                      </div>
                    </div>

                    {/* Completed Tasks */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
                      <div className="flex items-center justify-center mb-2">
                        <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                        <span className="text-sm font-medium text-gray-600">Completed</span>
                      </div>
                      <div className="text-2xl font-bold text-green-600">{completedTodoCount}</div>
                      <div className="text-xs text-gray-500">
                        {completedTodoCount === 1 ? 'task' : 'tasks'} done
                      </div>
                    </div>

                    {/* Progress Percentage */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center">
                      <div className="flex items-center justify-center mb-2">
                        <div className="w-3 h-3 bg-blue-400 rounded-full mr-2"></div>
                        <span className="text-sm font-medium text-gray-600">Progress</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round((completedTodoCount / todos.length) * 100)}%
                      </div>
                      <div className="text-xs text-gray-500">completed</div>
                    </div>
                  </div>
                )}

                {filter === 'active' && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
                    <div className="flex items-center justify-center mb-3">
                      <div className="w-4 h-4 bg-orange-400 rounded-full mr-3"></div>
                      <span className="text-lg font-medium text-gray-700">Active Tasks</span>
                    </div>
                    <div className="text-4xl font-bold text-orange-600 mb-2">{activeTodoCount}</div>
                    <div className="text-sm text-gray-500">
                      {activeTodoCount === 1 ? 'task' : 'tasks'} remaining to complete
                    </div>
                  </div>
                )}

                {filter === 'completed' && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
                    <div className="flex items-center justify-center mb-3">
                      <div className="w-4 h-4 bg-green-400 rounded-full mr-3"></div>
                      <span className="text-lg font-medium text-gray-700">Completed Tasks</span>
                    </div>
                    <div className="text-4xl font-bold text-green-600 mb-2">{completedTodoCount}</div>
                    <div className="text-sm text-gray-500">
                      {completedTodoCount === 1 ? 'task' : 'tasks'} finished
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
