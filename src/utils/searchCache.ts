import { Product, ProductsResponse } from '@/types';

interface CacheEntry {
  data: ProductsResponse;
  timestamp: number;
  query: string;
}

interface SearchCache {
  [key: string]: CacheEntry;
}

class SearchCacheManager {
  private cache: SearchCache = {};
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_SIZE = 10;
  private readonly RECENT_SEARCHES_KEY = 'recent-searches';

  // Check if we're in browser environment
  private isClient(): boolean {
    return typeof window !== 'undefined';
  }

  // Generate cache key from query
  private getCacheKey(query: string): string {
    return query.toLowerCase().trim();
  }

  // Check if cache entry is still valid
  private isCacheValid(entry: CacheEntry): boolean {
    return Date.now() - entry.timestamp < this.CACHE_DURATION;
  }

  // Get cached search results
  get(query: string): ProductsResponse | null {
    const key = this.getCacheKey(query);
    const entry = this.cache[key];

    if (entry && this.isCacheValid(entry)) {
      // Update timestamp for LRU behavior
      entry.timestamp = Date.now();
      return entry.data;
    }

    // Remove expired entry
    if (entry) {
      delete this.cache[key];
    }

    return null;
  }

  // Store search results in cache
  set(query: string, data: ProductsResponse): void {
    const key = this.getCacheKey(query);
    
    // If cache is full, remove oldest entry
    if (Object.keys(this.cache).length >= this.MAX_CACHE_SIZE) {
      this.evictOldest();
    }

    this.cache[key] = {
      data,
      timestamp: Date.now(),
      query: query.trim()
    };

    // Update recent searches
    this.updateRecentSearches(query);
  }

  // Remove oldest cache entry
  private evictOldest(): void {
    let oldestKey = '';
    let oldestTime = Date.now();

    for (const [key, entry] of Object.entries(this.cache)) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      delete this.cache[oldestKey];
    }
  }

  // Update recent searches list
  private updateRecentSearches(query: string): void {
    if (!this.isClient()) return;
    
    try {
      const trimmedQuery = query.trim();
      if (!trimmedQuery) return;

      let recentSearches: string[] = [];
      
      // Get existing recent searches from localStorage
      const stored = localStorage.getItem(this.RECENT_SEARCHES_KEY);
      if (stored) {
        recentSearches = JSON.parse(stored);
      }

      // Remove if already exists and add to front
      recentSearches = recentSearches.filter(search => search !== trimmedQuery);
      recentSearches.unshift(trimmedQuery);

      // Keep only last 10 searches
      recentSearches = recentSearches.slice(0, 10);

      // Save back to localStorage
      localStorage.setItem(this.RECENT_SEARCHES_KEY, JSON.stringify(recentSearches));
    } catch (error) {
      console.warn('Failed to update recent searches:', error);
    }
  }

  // Get recent searches
  getRecentSearches(): string[] {
    if (!this.isClient()) return [];
    
    try {
      const stored = localStorage.getItem(this.RECENT_SEARCHES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.warn('Failed to get recent searches:', error);
      return [];
    }
  }

  // Clear all cache
  clear(): void {
    this.cache = {};
    if (this.isClient()) {
      try {
        localStorage.removeItem(this.RECENT_SEARCHES_KEY);
      } catch (error) {
        console.warn('Failed to clear recent searches:', error);
      }
    }
  }

  // Get cache statistics
  getStats(): { size: number; keys: string[]; recentSearches: string[] } {
    return {
      size: Object.keys(this.cache).length,
      keys: Object.keys(this.cache),
      recentSearches: this.getRecentSearches()
    };
  }

  // Preload popular searches (can be called on app initialization)
  async preloadPopularSearches(apiCall: (query: string) => Promise<ProductsResponse>): Promise<void> {
    const popularQueries = ['phone', 'laptop', 'shirt', 'shoes', 'watch'];
    
    for (const query of popularQueries) {
      if (!this.get(query)) {
        try {
          const data = await apiCall(query);
          this.set(query, data);
        } catch (error) {
          console.warn(`Failed to preload search for "${query}":`, error);
        }
      }
    }
  }
}

// Create singleton instance
export const searchCache = new SearchCacheManager();

// Utility function to debounce search calls
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};
