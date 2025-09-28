import React from 'react';
import { GetStaticProps } from 'next';
import ProductCard from '@/components/ProductCard';
import ProductSkeleton from '@/components/ProductSkeleton';
import SearchBar from '@/components/SearchBar';
import { Product } from '@/types';
import { api } from '@/utils/api';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useSearch } from '@/hooks/useSearch';

interface HomeProps {
  initialProducts: Product[];
  totalProducts: number;
}

export default function Home({ initialProducts, totalProducts }: HomeProps) {
  const {
    query: searchQuery,
    results: products,
    loading,
    loadingMore,
    error,
    totalResults: totalProductsFromHook,
    hasMore,
    search,
    loadMore,
    clearSearch,
    recentSearches,
    isFromCache
  } = useSearch({
    initialProducts: initialProducts,
    initialTotal: totalProducts,
  });

  const lastElementRef = useInfiniteScroll({
    hasMore,
    isLoading: loadingMore,
    onLoadMore: loadMore,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Our Products</h1>
        <p className="text-gray-600 dark:text-gray-400">Discover amazing products at great prices</p>
      </div>

      {/* Search Bar */}
      <SearchBar 
        onSearch={search} 
        recentSearches={recentSearches}
        isFromCache={isFromCache}
        value={searchQuery}
      />

      {/* Results Summary */}
      {!loading && !error && (
        <div className="mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {!!searchQuery ? (
              <>
                Showing {products.length} of {totalProductsFromHook} results for "{searchQuery}"
              </>
            ) : (
              <>
                Showing {products.length} of {totalProductsFromHook} products
              </>
            )}
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4 mb-8">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">Error loading products</h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => search(searchQuery)}
                  className="bg-red-100 dark:bg-red-800 px-3 py-2 rounded-md text-sm font-medium text-red-800 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-700 transition-colors duration-200 cursor-pointer"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
          {products.map((product, index) => (
            <div
              key={product.id}
              ref={index === products.length - 1 ? lastElementRef : null}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}

      {/* Loading More Skeleton */}
      {loadingMore && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch mt-6">
          {Array.from({ length: 10 }).map((_, index) => (
            <ProductSkeleton key={`skeleton-${index}`} />
          ))}
        </div>
      )}

      {/* Initial Loading */}
      {loading && products.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch">
          {Array.from({ length: 10 }).map((_, index) => (
            <ProductSkeleton key={`loading-skeleton-${index}`} />
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && !error && products.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
            <svg
              className="w-12 h-12 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            {searchQuery ? 'No products found' : 'No products available'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {searchQuery 
              ? `No products match your search for "${searchQuery}". Try a different search term.`
              : 'There are currently no products available. Please check back later.'
            }
          </p>
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors duration-200 cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* End of Results */}
      {!loading && !loadingMore && !error && products.length > 0 && !hasMore && (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            You've reached the end of the results
          </p>
        </div>
      )}
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  try {
    const data = await api.getProductsPaginated(0);
    
    return {
      props: {
        initialProducts: data.products,
        totalProducts: data.total,
      },
      revalidate: 3600, // Revalidate every hour
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    return {
      props: {
        initialProducts: [],
        totalProducts: 0,
      },
    };
  }
};
