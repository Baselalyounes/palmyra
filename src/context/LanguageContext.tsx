import React, { createContext } from 'react';

export type Language = 'en' | 'ar' | 'es' | 'fr' | 'de' | 'ja' | 'zh' | 'pt' | 'ru' | 'hi';
export type TranslationKey = string;

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, replacements?: Record<string, string>) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
