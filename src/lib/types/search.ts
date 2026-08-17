/**
 * @fileOverview Standardized Search Schemas for the Jefis Ecosystem.
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface SearchFacetFilters {
  category?: string;
  condition?: 'new' | 'used';
  minPrice?: number;
  maxPrice?: number;
  is_negotiable?: boolean;
}

export type SortOption = 'nearest' | 'price_asc' | 'newest';

export interface SocialSearchQuery {
  query: string;
  center?: GeoPoint;
  radiusKm?: number; // e.g. 10km
}

export interface MarketplaceSearchQuery {
  query: string;
  center?: GeoPoint;
  radiusKm?: number;
  facets?: SearchFacetFilters;
  sort?: SortOption;
}
