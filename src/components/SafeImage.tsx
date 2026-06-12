'use client';

import Image, { ImageProps } from 'next/image';
import React from 'react';

interface SafeImageProps extends Omit<ImageProps, 'alt'> {
  alt?: string;
}

/**
 * @fileOverview Universal Safe Image Node.
 * Hardened to ensure every visual node in the Jefis Ecosystem has a valid 
 * alt attribute for accessibility compliance.
 */
export const SafeImage: React.FC<SafeImageProps> = ({ alt = 'Image', ...props }) => {
  return <Image alt={alt || 'Image'} {...props} />;
};
