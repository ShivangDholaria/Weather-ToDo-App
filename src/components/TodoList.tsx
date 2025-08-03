import React from 'react';
import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onDelete }) => {
  return (
    <div className={`group flex items-center justify-between p-5 bg-white rounded-xl shadow-sm border transition-all duration-200 hover:shadow-md ${
      todo.completed 
        ? 'border-green-200 bg-gradient-to-r from-green-50 to-emerald-50' 
        : 'border-gray-200 hover:border-blue-200'
    }`}>
      <div className="flex items-center space-x-5">
        <div className="relative">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
            className="h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition-all duration-200 cursor-pointer"
          />
          {todo.completed && (
            <svg className="absolute -top-0.5 -left-0.5 h-6 w-6 text-green-500 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
        <span
          className={`transition-all duration-200 text-base leading-relaxed ${
            todo.completed
              ? 'text-green-700 line-through text-opacity-75'
              : 'text-gray-900'
          }`}
        >
          {todo.text}
        </span>
        {todo.completed && (
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
            ✓ Done
          </span>
        )}
      </div>
      <button
        onClick={() => onDelete(todo.id)}
        className="bg-red-500 text-white hover:bg-red-600 px-6 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 flex-shrink-0 shadow-lg border-2 border-red-400 font-bold text-2xl min-w-[60px] min-h-[50px]"
        title="Delete task"
      >
        X
      </button>
    </div>
  );
};

export default TodoItem;
