'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface SafeImageProps extends Omit<ImageProps, 'alt'> {
  alt?: string;
}

/**
 * @fileOverview Universal Safe Image Node.
 * Hardened to ensure every visual node in the Jefis Ecosystem is optimized.
 * Features: Blur-up placeholders, loading transitions, and accessibility compliance.
 */

// A high-fidelity tiny base64 placeholder for the "Blur-up" effect
const DEFAULT_BLUR_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<SafeImageProps> = ({ alt = 'Image', className, ...props }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        alt={alt || 'Ecosystem Node'}
        placeholder="blur"
        blurDataURL={DEFAULT_BLUR_URL}
        onLoadingComplete={() => setIsLoading(false)}
        className={cn(
          "transition-all duration-700 ease-in-out",
          isLoading ? "scale-105 blur-lg grayscale" : "scale-100 blur-0 grayscale-0",
          props.fill ? "object-cover" : ""
        )}
        {...props}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-muted/20 animate-pulse pointer-events-none" />
      )}
    </div>
  );
};
