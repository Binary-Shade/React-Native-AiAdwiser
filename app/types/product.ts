// src/types/product.ts
export interface Product {
    brand: string;
    product_name: string;
    price: number;
    category: string;
    description: string;
  }
  
  export interface CategoryItem {
    name: string;
    icon: string;
    iconType: 'Feather' | 'Ionicons' | 'FontAwesome5' | 'MaterialIcons' | 'AntDesign';
    color: string;
    route: string;
  }
  
  export type IconType = 'Feather' | 'Ionicons' | 'FontAwesome5' | 'MaterialIcons' | 'AntDesign';

  export interface ProductRecommendation extends Product {
    matchScore: number;
    explanation: string;
    keyFeatures: string[];
    valueAssessment: string;
    whyRecommended: string;
  }
  
  export interface APIRecommendationsResponse {
    recommendations: ProductRecommendation[];
  }
  
  export interface PerplexityAPIResponse {
    choices: {
      message: {
        content: string;
      };
    }[];
  }
  
  export interface UseProductReturn {
    recommendations: ProductRecommendation[];
    loading: boolean;
    error: string | null;
    getRecommendations: (userQuery: string, productCatalog: Product[]) => Promise<void>;
    resetRecommendations: () => void;
  }
  
  // Custom error classes for better error handling
  export class APIError extends Error {
    constructor(
      message: string,
      public statusCode?: number,
      public response?: string
    ) {
      super(message);
      this.name = 'APIError';
    }
  }
  
  export class ValidationError extends Error {
    constructor(message: string, public field?: string) {
      super(message);
      this.name = 'ValidationError';
    }
  }
  
  export class ParseError extends Error {
    constructor(message: string, public rawResponse?: string) {
      super(message);
      this.name = 'ParseError';
    }
  }
  