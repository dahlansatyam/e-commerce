import { Product, ProductsResponse, ProductResponse } from '@/types';

const API_BASE_URL = 'https://dummyjson.com';

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithErrorHandling<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new ApiError(
        `HTTP error! status: ${response.status}`,
        response.status
      );
    }
    
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Handle network errors
    throw new ApiError(
      'Network error: Unable to fetch data. Please check your connection.',
      0
    );
  }
}

export const api = {
  // Fetch all products
  async getProducts(): Promise<ProductsResponse> {
    return fetchWithErrorHandling<ProductsResponse>(`${API_BASE_URL}/products`);
  },

  // Fetch a single product by ID
  async getProduct(id: string | number): Promise<ProductResponse> {
    return fetchWithErrorHandling<ProductResponse>(`${API_BASE_URL}/products/${id}`);
  },

  // Fetch products with pagination
  async getProductsPaginated(skip: number = 0, limit: number = 30): Promise<ProductsResponse> {
    return fetchWithErrorHandling<ProductsResponse>(
      `${API_BASE_URL}/products?skip=${skip}&limit=${limit}`
    );
  },

  // Search products
  async searchProducts(query: string): Promise<ProductsResponse> {
    return fetchWithErrorHandling<ProductsResponse>(
      `${API_BASE_URL}/products/search?q=${encodeURIComponent(query)}`
    );
  },

  // Search products with pagination
  async searchProductsPaginated(query: string, skip: number = 0, limit: number = 10): Promise<ProductsResponse> {
    return fetchWithErrorHandling<ProductsResponse>(
      `${API_BASE_URL}/products/search?q=${encodeURIComponent(query)}&skip=${skip}&limit=${limit}`
    );
  },

  // Get products by category
  async getProductsByCategory(category: string): Promise<ProductsResponse> {
    return fetchWithErrorHandling<ProductsResponse>(
      `${API_BASE_URL}/products/category/${encodeURIComponent(category)}`
    );
  },
};

// Utility function to format price
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
};

// Utility function to calculate discounted price
export const calculateDiscountedPrice = (price: number, discountPercentage: number): number => {
  return price * (1 - discountPercentage / 100);
};

// Utility function to format rating
export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};
