import { createContext, useContext, useState, useEffect } from 'react';
import { translations } from './translations';

const LanguageContext = createContext(null);

const FONT_SCALES = ['sm', 'base', 'lg'];

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('loksahayak_lang');
    return saved === 'pa' ? 'pa' : 'en';
  });

  const [fontScaleIndex, setFontScaleIndex] = useState(() => {
    const saved = Number(localStorage.getItem('loksahayak_font_scale'));
    return Number.isInteger(saved) && saved >= 0 && saved < FONT_SCALES.length ? saved : 1;
  });

  useEffect(() => {
    localStorage.setItem('loksahayak_lang', language);
    document.documentElement.lang = language === 'pa' ? 'pa' : 'en';
  }, [language]);

  useEffect(() => {
    localStorage.setItem('loksahayak_font_scale', String(fontScaleIndex));
  }, [fontScaleIndex]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'pa' : 'en'));
  };

  const decreaseFont = () => {
    setFontScaleIndex((prev) => Math.max(0, prev - 1));
  };

  const increaseFont = () => {
    setFontScaleIndex((prev) => Math.min(FONT_SCALES.length - 1, prev + 1));
  };

  const fontScale = FONT_SCALES[fontScaleIndex];
  const t = translations[language];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        fontScale,
        fontScaleIndex,
        decreaseFont,
        increaseFont,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
