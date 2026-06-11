
import data from '@/app/lib/placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;

/**
 * Retrieves a placeholder image URL by ID from the centralized registry.
 * @param id The unique identifier for the placeholder.
 * @returns The imageUrl or a generic fallback.
 */
export const getPlaceholderImage = (id: string) => {
  return PlaceHolderImages.find(img => img.id === id)?.imageUrl || "https://picsum.photos/seed/jefis/800/600";
};
