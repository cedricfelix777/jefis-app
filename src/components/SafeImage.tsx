'use client';

import Image, { ImageProps } from 'next/image';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Universal Safe Image Node.
 * Optimized with asynchronous decoding to prevent Main Thread blocking.
 */

const DEFAULT_BLUR = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";

export const SafeImage: React.FC<Omit<ImageProps, 'alt'> & { alt?: string }> = ({ 
    alt = 'Ecosystem Node', 
    className, 
    priority = false, 
    ...props 
}) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className={cn("relative overflow-hidden bg-muted/5", className)}>
      <Image
        alt={alt}
        placeholder="blur"
        blurDataURL={DEFAULT_BLUR}
        decoding="async" // Offloads decoding from Main Thread
        priority={priority}
        onLoad={() => setIsLoading(false)}
        className={cn(
          "transition-all duration-700 ease-out",
          isLoading ? "scale-105 blur-2xl opacity-0" : "scale-100 blur-0 opacity-100",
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
