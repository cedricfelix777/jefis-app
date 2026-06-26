'use client';

import { useState, useEffect } from 'react';

// Custom hook to handle debouncing input text changes for Jefis Ecosystem
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * @fileOverview High-Fidelity Resilient Translator.
 * Utilizes public mirror nodes for zero-latency English -> Spanish/Swahili transmission.
 * Features a 600ms debounce guard to optimize network bandwidth.
 */
export default function ResilientTranslator() {
  const [inputText, setInputText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [targetLang, setTargetLang] = useState<'es' | 'sw'>('es');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Use the debounce hook with a 600ms delay for high-performance input sync
  const debouncedInput = useDebounce<string>(inputText, 600);

  // Trigger translation automatically whenever the debounced input or target language changes
  useEffect(() => {
    const fetchTranslation = async () => {
      if (!debouncedInput.trim()) {
        setTranslatedText('');
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // High-Fidelity Sync: Targeting the Lingva V1 Mirror Node
        const response = await fetch(
          `https://lingva.ml/api/v1/en/${targetLang}/${encodeURIComponent(debouncedInput)}`
        );

        if (!response.ok) {
          throw new Error('API server down or throttled.');
        }

        const data = await response.json();
        setTranslatedText(data.translation || 'No translation returned.');
      } catch (err) {
        console.error('Translation error:', err);
        setError('Failed to fetch translation. The API might be rate-limited.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTranslation();
  }, [debouncedInput, targetLang]);

  return (
    <div className="w-full max-w-lg mx-auto rounded-[2.5rem] border border-slate-800 bg-slate-900/50 p-8 shadow-2xl backdrop-blur-xl animate-in fade-in duration-700">
      
      {/* Header Title */}
      <div className="mb-8 text-center space-y-1">
        <h1 className="bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-3xl font-black italic uppercase tracking-tighter text-transparent">
          Mirror Pulse
        </h1>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          Zero-Latency Transmission Node
        </p>
      </div>

      {/* Language Selection Tabs */}
      <div className="mb-6 flex rounded-2xl bg-slate-950/80 p-1.5 border border-slate-800 shadow-inner">
        <button
          type="button"
          onClick={() => setTargetLang('es')}
          className={`flex-1 rounded-xl py-3 text-xs font-black uppercase italic tracking-tighter transition-all duration-300 ${
            targetLang === 'es'
              ? 'bg-primary text-white shadow-xl'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          🇪🇸 Spanish (ES)
        </button>
        <button
          type="button"
          onClick={() => setTargetLang('sw')}
          className={`flex-1 rounded-xl py-3 text-xs font-black uppercase italic tracking-tighter transition-all duration-300 ${
            targetLang === 'sw'
              ? 'bg-indigo-600 text-white shadow-xl'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          🇹🇿 Swahili (SW)
        </button>
      </div>

      {/* Input Text Area */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
            <label htmlFor="english-input" className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                English Source
            </label>
            <span className="text-[9px] font-mono text-slate-700">{inputText.length}/1000</span>
        </div>
        <textarea
          id="english-input"
          className="h-32 w-full rounded-2xl border border-slate-800 bg-slate-950 p-5 text-base text-slate-100 placeholder:italic placeholder-slate-600 shadow-inner outline-none transition duration-200 focus:ring-1 focus:ring-primary/30 resize-none"
          value={inputText}
          onChange={(e) => setInputText(e.target.value.substring(0, 1000))}
          placeholder="Start typing your English text here..."
        />
      </div>

      {/* Divider and Status Animation */}
      <div className="relative my-8 flex items-center justify-center">
        <div className="w-full border-t border-slate-800/80 border-dashed"></div>
        {isLoading && (
          <div className="absolute flex items-center gap-2 rounded-full bg-slate-950 px-4 py-1.5 border border-slate-800 text-[10px] text-primary font-black uppercase tracking-widest animate-pulse shadow-2xl">
            <span className="h-2 w-2 rounded-full bg-primary animate-ping"></span>
            Syncing...
          </div>
        )}
      </div>

      {/* Output Area */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
            {targetLang === 'es' ? 'Spanish Archive' : 'Swahili Archive'}
          </span>
        </div>
        <div className="min-h-32 w-full rounded-2xl border border-slate-800/60 bg-slate-950/40 p-5 text-lg font-black italic tracking-tighter text-slate-200 backdrop-blur-sm select-all whitespace-pre-wrap transition-all shadow-inner">
          {error ? (
            <p className="text-rose-500/90 font-medium text-sm leading-relaxed">"{error}"</p>
          ) : translatedText ? (
            <p className="leading-relaxed">"{translatedText}"</p>
          ) : (
            <p className="text-sm font-medium italic text-slate-700 select-none">Waiting for input...</p>
          )}
        </div>
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-center gap-2 opacity-30">
        <ShieldCheck className="h-4 w-4 text-green-500" />
        <span className="text-[8px] font-black uppercase tracking-[0.3em]">End-to-End Mirror Protocol V1.0</span>
      </div>

    </div>
  );
}
