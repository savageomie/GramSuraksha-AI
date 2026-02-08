import { useState, useCallback } from 'react';

/**
 * Hook for AI-powered transliteration of user input.
 */
export function useTransliteration(language) {
    const [isTransliterating, setIsTransliterating] = useState(false);

    const transliterate = useCallback(async (text) => {
        if (!text || !language || language === 'en') return text;

        // Only transliterate if there are Roman characters
        if (!/[a-zA-Z]/.test(text)) return text;

        setIsTransliterating(true);
        try {
            const response = await fetch('/system/transliterate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, language })
            });

            if (response.ok) {
                const data = await response.json();
                return data.result;
            }
        } catch (err) {
            console.error("Transliteration Hook Error:", err);
        } finally {
            setIsTransliterating(false);
        }
        return text;
    }, [language]);

    return { transliterate, isTransliterating };
}
