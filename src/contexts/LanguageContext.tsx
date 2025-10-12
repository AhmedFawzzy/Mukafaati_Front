import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  isRTL: boolean;
  direction: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  const [language, setLanguageState] = useState(i18n.language || 'en');
  
  const isRTL = language === 'ar';
  const direction = isRTL ? 'rtl' : 'ltr';

  const setLanguage = async (lang: string) => {
    try {
      console.log('Changing language to:', lang);
      console.log('Current i18n language before change:', i18n.language);
      
      // Change language in i18next first
      await i18n.changeLanguage(lang);
      
      console.log('i18n language after change:', i18n.language);
      
      // Update local state
      setLanguageState(lang);
      
      // Update localStorage
      localStorage.setItem('language', lang);
      
      // Update document direction and language
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
      
      console.log('Document direction set to:', document.documentElement.dir);
      console.log('Document language set to:', document.documentElement.lang);
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  useEffect(() => {
    // Set initial direction and language
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    
    // Listen for language changes from i18next
    const handleLanguageChange = (lng: string) => {
      setLanguageState(lng);
      document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lng;
    };

    i18n.on('languageChanged', handleLanguageChange);

    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [i18n, direction, language]);

  // Sync with i18next language on mount
  useEffect(() => {
    if (i18n.language && i18n.language !== language) {
      setLanguageState(i18n.language);
    }
  }, [i18n.language, language]);

  const value: LanguageContextType = {
    language,
    setLanguage,
    isRTL,
    direction,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
