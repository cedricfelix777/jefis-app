'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface SafeImageProps extends Omit<ImageProps, 'alt'> {
  alt?: string;
}

/**
 * @fileOverview Universal Safe Image Node for Jefis.
 * Hardened to ensure every visual node is optimized for the GLOBAL DIGITAL COMMUNITY.
 * Features: Blur-up placeholders, loading transitions, and automatic format conversion.
 */

// A high-fidelity tiny base64 placeholder for the "Blur-up" effect (1x1 gray pixel)
const DEFAULT_BLUR_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<SafeImageProps> = ({ alt = 'Ecosystem Node', className, ...props }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        alt={alt}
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
