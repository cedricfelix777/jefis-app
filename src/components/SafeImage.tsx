'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface SafeImageProps extends Omit<ImageProps, 'alt'> {
  alt?: string;
}

/**
 * @fileOverview Universal Safe Image Node for Jefis.
 * Hardened to ensure every visual node is optimized for the GLOBAL DIGITAL COMMUNITY.
 * Features: Optimized onLoad transitions and high-fidelity blur-up placeholders.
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
        onLoad={() => setIsLoading(false)}
        className={cn(
          "transition-all duration-500 ease-in-out",
          isLoading ? "scale-105 blur-lg grayscale opacity-0" : "scale-100 blur-0 grayscale-0 opacity-100",
          props.fill ? "object-cover" : ""
        )}
        {...props}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-muted/10 animate-pulse pointer-events-none" />
      )}
    </div>
  );
};
