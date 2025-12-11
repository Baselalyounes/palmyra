import React, { useState, useEffect } from 'react';
import OnboardingScreen from './components/OnboardingScreen';
import MainScreen from './components/MainScreen';
import { User } from './types';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { Settings } from 'luxon';
import { LanguageContext, Language, TranslationKey } from './context/LanguageContext';
import { translations } from './lib/translations';
import './styles.css';

const getInitialLanguage = (): Language => {
    const savedLang = localStorage.getItem('palmyra-lang') as Language;
    if (savedLang && translations[savedLang]) {
        return savedLang;
    }
    const browserLang = navigator.language.split('-')[0] as Language;
    if (translations[browserLang]) {
        return browserLang;
    }
    return 'en';
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    // Simulate loading user data from storage
    const storedUser = localStorage.getItem('palmyra-user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('palmyra-lang', lang);
    Settings.defaultLocale = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  useEffect(() => {
    setLanguage(language);
  }, [language]);


  const handleLogin = (newUser: User) => {
    localStorage.setItem('palmyra-user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const handleUpdateUser = (updatedUser: User) => {
    localStorage.setItem('palmyra-user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('palmyra-user');
    setUser(null);
  };
  
  const t = (key: TranslationKey, replacements?: Record<string, string>): string => {
    let translation = translations[language]?.[key] || translations.en[key] || key;
    if (replacements && translation) {
        Object.keys(replacements).forEach(rKey => {
            translation = translation.replace(`{${rKey}}`, replacements[rKey]);
        });
    }
    return translation;
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
     <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {user ? (
        <MainScreen user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
      ) : (
        <OnboardingScreen onComplete={handleLogin} />
      )}
     </LanguageContext.Provider>
  );
};

export default App;