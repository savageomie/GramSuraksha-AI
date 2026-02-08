import { useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import en from '../i18n/en.json';
import hi from '../i18n/hi.json';
import mr from '../i18n/mr.json';

const translations = {
    en,
    hi,
    mr
};

export const useTranslate = () => {
    const { language } = useContext(LanguageContext);
    const currentTranslations = translations[language] || translations['en'];

    const t = (key) => {
        // Support nested keys like "nav.home"
        const keys = key.split('.');
        let value = currentTranslations;

        for (const k of keys) {
            value = value?.[k];
        }

        // Fallback to English if missing
        if (!value) {
            let fallback = translations['en'];
            for (const k of keys) {
                fallback = fallback?.[k];
            }
            return fallback || key; // Return key if absolutely nothing found
        }

        return value;
    };

    return { t, language };
};
