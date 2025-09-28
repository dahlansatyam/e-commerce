import { useState, useEffect, useCallback } from 'react';
import { Product, ProductsResponse } from '@/types';
import { api } from '@/utils/api';
import { searchCache, debounce } from '@/utils/searchCache';

interface UseSearchOptions {
  initialQuery?: string;
  debounceDelay?: number;
  productsPerPage?: number;
  initialProducts?: Product[];
  initialTotal?: number;
}

interface UseSearchReturn {
  query: string;
  setQuery: (query: string) => void;
  results: Product[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  totalResults: number;
  hasMore: boolean;
  currentPage: number;
  search: (query: string, page?: number) => Promise<void>;
  loadMore: () => Promise<void>;
  clearSearch: () => void;
  recentSearches: string[];
  isFromCache: boolean;
}

export const useSearch = ({
  initialQuery = '',
  debounceDelay = 300,
  productsPerPage = 10,
  initialProducts = [],
  initialTotal = 0
}: UseSearchOptions = {}): UseSearchReturn => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(initialTotal);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialProducts.length >= productsPerPage);
  const [isFromCache, setIsFromCache] = useState(false);

  // Get recent searches
  const recentSearches = searchCache.getRecentSearches();

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (searchQuery: string, page: number = 0) => {
      if (!searchQuery.trim()) {
        // Show initial products when no search query
        setResults(initialProducts);
        setTotalResults(initialTotal); // Changed from initialProducts.length to initialTotal
        setHasMore(initialProducts.length >= productsPerPage);
        setIsFromCache(false);
        return;
      }

      setLoading(true);
      setError(null);
      setIsFromCache(false);

      try {
        let data: ProductsResponse;

        // Check cache first
        const cachedData = searchCache.get(searchQuery);
        if (cachedData && page === 0) {
          // Use cached data for first page
          data = cachedData;
          setIsFromCache(true);
        } else {
          // Fetch from API
          if (searchQuery.trim()) {
            data = await api.searchProductsPaginated(
              searchQuery,
              page * productsPerPage,
              productsPerPage
            );
          } else {
            data = await api.getProductsPaginated(
              page * productsPerPage,
              productsPerPage
            );
          }

          // Cache the results (only for first page)
          if (page === 0) {
            searchCache.set(searchQuery, data);
          }
        }

        if (page === 0) {
          // New search - replace results
          setResults(data.products);
          setCurrentPage(0);
        } else {
          // Load more - append results
          setResults(prev => [...prev, ...data.products]);
          setCurrentPage(page);
        }

        setTotalResults(data.total);
        setHasMore((page + 1) * productsPerPage < data.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
        setTotalResults(0);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    }, debounceDelay),
    [debounceDelay, productsPerPage, initialProducts, initialTotal] // Added initialTotal to dependencies
  );

  // Search function
  const search = useCallback(async (searchQuery: string, page: number = 0) => {
    setQuery(searchQuery);
    await debouncedSearch(searchQuery, page);
  }, [debouncedSearch]);

  // Load more function
  const loadMore = useCallback(async () => {
    if (!loadingMore && hasMore) {
      if (query.trim()) {
        // Load more search results
        setLoadingMore(true);
        try {
          await debouncedSearch(query, currentPage + 1);
        } finally {
          setLoadingMore(false);
        }
      } else {
        // Load more initial products
        setLoadingMore(true);
        setError(null);
        
        try {
          const data = await api.getProductsPaginated(
            (currentPage + 1) * productsPerPage,
            productsPerPage
          );
          
          setResults(prev => [...prev, ...data.products]);
          setCurrentPage(currentPage + 1);
          setTotalResults(data.total);
          setHasMore((currentPage + 2) * productsPerPage < data.total);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load more products');
        } finally {
          setLoadingMore(false);
        }
      }
    }
  }, [loadingMore, hasMore, query, currentPage, debouncedSearch, productsPerPage]);

  // Clear search function
  const clearSearch = useCallback(() => {
    setQuery('');
    setResults(initialProducts);
    setTotalResults(initialTotal); // Changed from initialProducts.length to initialTotal
    setCurrentPage(0);
    setHasMore(initialProducts.length >= productsPerPage);
    setError(null);
    setIsFromCache(false);
  }, [initialProducts, initialTotal, productsPerPage]); // Added initialTotal to dependencies

  // Effect to trigger search when query changes (but not on initial mount)
  useEffect(() => {
    if (query !== initialQuery && query.trim()) {
      debouncedSearch(query, 0);
    }
  }, [query, debouncedSearch, initialQuery]);

  return {
    query,
    setQuery,
    results,
    loading,
    loadingMore,
    error,
    totalResults,
    hasMore,
    currentPage,
    search,
    loadMore,
    clearSearch,
    recentSearches,
    isFromCache
  };
};
