import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, items, updateQuantity } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  
  // Check if product is in cart
  const cartItem = items.find(item => item.id === product.id);
  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.quantity || 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation to product page
    e.stopPropagation(); // Stop event bubbling
    
    setIsAdding(true);
    addToCart(product);
    
    // Brief loading state for better UX
    setTimeout(() => setIsAdding(false), 500);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group transform hover:-translate-y-1 h-full flex flex-col">
      {/* Product Image - Clickable to product page */}
      <Link href={`/products/${product.id}`} className="cursor-pointer">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      </Link>
      
      <div className="p-4 flex flex-col flex-grow">
        {/* Product Title - Clickable to product page */}
        <Link href={`/products/${product.id}`} className="cursor-pointer">
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 flex-grow hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
            {product.title}
          </h3>
        </Link>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1">
            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-gray-400">{product.rating}</span>
          </div>
          
          <span className="text-lg font-bold text-green-600 dark:text-green-400">
            ${product.price}
          </span>
        </div>
        
        {product.discountPercentage > 0 && (
          <div className="text-sm text-red-600 dark:text-red-400 font-medium mb-3">
            {product.discountPercentage}% off
          </div>
        )}

        {/* Add to Cart Button */}
        <div className="mt-auto">
          {isInCart ? (
            <div className="flex items-center justify-center space-x-3">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  updateQuantity(product.id, cartQuantity - 1);
                }}
                className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200 cursor-pointer flex items-center justify-center border border-red-200 dark:border-red-800"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              
              <span className="text-lg font-bold text-gray-900 dark:text-white min-w-[2rem] text-center bg-gray-50 dark:bg-gray-800 px-3 py-1 rounded-lg border border-gray-200 dark:border-gray-700">
                {cartQuantity}
              </span>
              
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  updateQuantity(product.id, cartQuantity + 1);
                }}
                disabled={product.stock === cartQuantity}
                className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors duration-200 cursor-pointer flex items-center justify-center border border-green-200 dark:border-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </button>
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={isAdding || product.stock === 0}
              className={`w-full py-2 px-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                isAdding || product.stock === 0
                  ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 cursor-pointer transform hover:scale-105'
              }`}
            >
              {isAdding ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Adding...</span>
                </div>
              ) : product.stock === 0 ? (
                'Out of Stock'
              ) : (
                'Add'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
