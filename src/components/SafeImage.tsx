'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface SafeImageProps extends Omit<ImageProps, 'alt'> {
  alt?: string;
}

/**
 * @fileOverview Universal Safe Image Node for Jefis.
 * Optimized with asynchronous decoding to prevent Main Thread blocking.
 * Features strict memory retention management via quality and format parameters.
 */

const DEFAULT_BLUR_URL = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<SafeImageProps> = ({ alt = 'Ecosystem Node', className, priority = false, ...props }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={cn("relative overflow-hidden bg-muted/5", className)}>
      <Image
        alt={alt}
        placeholder="blur"
        blurDataURL={DEFAULT_BLUR_URL}
        decoding="async" // CRITICAL: Offloads image decoding from the main thread
        priority={priority} // Optimization: Use for above-the-fold content
        onLoad={() => setIsLoading(false)}
        className={cn(
          "transition-all duration-700 ease-out",
          isLoading ? "scale-105 blur-2xl opacity-0" : "scale-100 blur-0 opacity-100",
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
