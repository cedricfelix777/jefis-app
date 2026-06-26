'use client';

import { useState, useEffect } from 'react';

// 1. Completely isolated custom debounce hook to optimize transmission nodes
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

/**
 * @fileOverview High-Performance Cloud Translator.
 * Utilizes public mirror nodes for zero-latency English -> Spanish/Swahili transmission.
 * 100% network-driven protocol with zero local file downloads.
 */
export default function CleanTranslator() {
  const [inputText, setInputText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [targetLang, setTargetLang] = useState<'es' | 'sw'>('es');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedInput = useDebounce<string>(inputText, 600);

  // 2. Pure network-based translation execution loop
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
        // Establishing a secure link for English-to-Target transmission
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
      
      <div className="mb-8 text-center space-y-1">
        <h1 className="bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-3xl font-black italic uppercase tracking-tighter text-transparent">
          Instant Cloud Translator
        </h1>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
          100% Cloud Network Driven Setup
        </p>
      </div>

      {/* Language Selection Tabs */}
      <div className="mb-6 flex rounded-2xl bg-slate-950/80 p-1.5 border border-slate-800 shadow-inner">
        <button
          type="button"
          onClick={() => setTargetLang('es')}
          className={`flex-1 rounded-xl py-3 text-xs font-black uppercase italic tracking-tighter transition-all duration-300 ${
            targetLang === 'es' ? 'bg-primary text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          🇪🇸 Spanish
        </button>
        <button
          type="button"
          onClick={() => setTargetLang('sw')}
          className={`flex-1 rounded-xl py-3 text-xs font-black uppercase italic tracking-tighter transition-all duration-300 ${
            targetLang === 'sw' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          🇹🇿 Swahili
        </button>
      </div>

      {/* Input Text Area */}
      <div className="space-y-3">
        <label htmlFor="english-input" className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">
          English Source Text
        </label>
        <textarea
          id="english-input"
          className="h-32 w-full rounded-2xl border border-slate-800 bg-slate-950 p-5 text-base text-slate-100 placeholder:italic placeholder-slate-600 shadow-inner outline-none transition duration-200 focus:ring-1 focus:ring-primary/30 resize-none"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type your message here..."
        />
      </div>

      {/* Divider and Status Animation */}
      <div className="relative my-8 flex items-center justify-center">
        <div className="w-full border-t border-slate-800/80 border-dashed"></div>
        {isLoading && (
          <div className="absolute flex items-center gap-2 rounded-full bg-slate-950 px-4 py-1.5 border border-slate-800 text-[10px] text-primary font-black uppercase tracking-widest animate-pulse shadow-2xl">
            <span className="h-2 w-2 rounded-full bg-primary animate-ping"></span>
            Translating...
          </div>
        )}
      </div>

      {/* Output Area */}
      <div className="space-y-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-1">
          Translation Result
        </span>
        <div className="min-h-32 w-full rounded-2xl border border-slate-800/60 bg-slate-950/40 p-5 text-lg font-black italic tracking-tighter text-slate-200 backdrop-blur-sm select-all whitespace-pre-wrap shadow-inner transition-all">
          {error ? (
            <p className="text-rose-500/90 font-medium text-sm leading-relaxed">{error}</p>
          ) : translatedText ? (
            <p className="leading-relaxed">"{translatedText}"</p>
          ) : (
            <p className="text-sm font-medium italic text-slate-700 select-none">Waiting for input...</p>
          )}
        </div>
      </div>

    </div>
  );
}
