'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * @fileOverview High-Fidelity On-Device Translation Hook.
 * Utilizes the experimental browser window.translation API for offline AI processing.
 * - Handles model detection (en -> es, en -> sw).
 * - Manages local model download states.
 * - Provides typed translation logic for the Jefis Ecosystem.
 */

declare global {
  interface Window {
    translation?: {
      canTranslate: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<TranslationAvailability>;
      createTranslator: (options: { sourceLanguage: string; targetLanguage: string }) => Promise<Translator>;
    };
  }
}

type TranslationAvailability = 'no' | 'readily' | 'after-download';

interface Translator {
  translate: (text: string) => Promise<string>;
  ready?: Promise<void>;
}

export function useOnDeviceTranslation() {
  const [isSupported, setIsSupported] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Identity Protocol: Check browser compatibility on mount
    if (typeof window !== 'undefined' && 'translation' in window) {
      setIsSupported(true);
    }
  }, []);

  const translateText = useCallback(async (text: string, from: string, to: string): Promise<string> => {
    if (!window.translation) {
      throw new Error('On-device translation node not supported in this browser.');
    }

    try {
      const availability = await window.translation.canTranslate({ 
        sourceLanguage: from, 
        targetLanguage: to 
      });

      if (availability === 'no') {
        throw new Error(`Signal Failed: Translation from ${from} to ${to} is unavailable.`);
      }

      if (availability === 'after-download') {
        setIsModelLoading(true);
      }

      const translator = await window.translation.createTranslator({ 
        sourceLanguage: from, 
        targetLanguage: to 
      });

      // Wait for model pack synchronization if required
      if (translator.ready) {
        await translator.ready;
      }

      setIsModelLoading(false);
      return await translator.translate(text);
    } catch (err: any) {
      const msg = err.message || 'Translation Pulse Interrupted';
      setError(msg);
      setIsModelLoading(false);
      throw new Error(msg);
    }
  }, []);

  const checkAvailability = useCallback(async (from: string, to: string) => {
      if (!window.translation) return 'no';
      return await window.translation.canTranslate({ sourceLanguage: from, targetLanguage: to });
  }, []);

  return {
    isSupported,
    isModelLoading,
    error,
    translateText,
    checkAvailability
  };
}
