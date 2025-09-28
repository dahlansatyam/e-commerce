import React from 'react';
import Link from 'next/link';
import CartIcon from './CartIcon';
import ThemeToggle from './ThemeToggle';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-300 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center cursor-pointer">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
              ShopEase
            </h1>
          </Link>
          
          <nav className="flex items-center space-x-4">
            <Link
              href="/"
              className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors duration-200 cursor-pointer"
            >
              Home
            </Link>
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <CartIcon />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
