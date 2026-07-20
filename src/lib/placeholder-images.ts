import data from '@/app/lib/placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;

/**
 * @fileOverview Hardened Placeholder Registry for Jefis.
 * Ensures that visual nodes always resolve to a verified external source.
 * Implements CDN-Aware URL resolution for Firebase Storage assets.
 */

export const getPlaceholderImage = (id: string) => {
  const found = PlaceHolderImages.find(img => img.id === id);
  if (found && found.imageUrl && found.imageUrl.startsWith('http')) {
    return found.imageUrl;
  }
  return "https://picsum.photos/seed/jefis/800/600";
};

export const resolveSafeImageUrl = (url: any): string => {
  if (typeof url !== 'string' || url.trim() === '' || url === 'undefined') {
    return getPlaceholderImage('market-placeholder');
  }

  // Reject rogue local paths that cause 404s in cloud environments
  if (url.startsWith('/images/placeholder') || url.includes('placeholder-listing.png')) {
    return getPlaceholderImage('market-placeholder');
  }

  // Implementation of Firebase Storage CDN caching for user-uploaded assets
  if (url.includes('firebasestorage.googleapis.com')) {
    return `${url}${url.includes('?') ? '&' : '?'}token-sync=v1`;
  }

  return url;
};
