'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';

const ThemeDebug: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 shadow-lg z-50">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">Theme Debug</h3>
      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Current theme: {theme}</p>
      <button
        onClick={toggleTheme}
        className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
      >
        Toggle Theme
      </button>
    </div>
  );
};

export default ThemeDebug;
