import React, { useState, useEffect } from 'react';
import { Volume2, StopCircle } from 'lucide-react';

const LANGUAGE_MAP = {
    'en': 'en-IN',
    'hi': 'hi-IN',
    'mr': 'mr-IN'
};

export default function SpeakButton({ text, language }) {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [supported, setSupported] = useState(false);

    const [voices, setVoices] = useState([]);
    const utteranceQueueRef = React.useRef([]);
    const currentIndexRef = React.useRef(0);

    useEffect(() => {
        if ('speechSynthesis' in window) {
            setSupported(true);

            const loadVoices = () => {
                const availableVoices = window.speechSynthesis.getVoices();
                if (availableVoices.length > 0) {
                    setVoices(availableVoices);
                }
            };

            loadVoices();
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, []);

    const handleSpeak = () => {
        if (!supported) return;

        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }
        // Clean text: remove Markdown *, #, etc for cleaner speech
        const cleanText = (text || '').replace(/[*#_`]/g, '').trim();

        if (!cleanText) return;

        // Split into safe chunks (approx 180 chars, try to end on sentence boundaries)
        const maxLen = 180; // conservative to avoid engine limits
        const chunks = [];
        const sentences = cleanText.match(/[^.!?\n]+[.!?\n]?/g) || [cleanText];
        let current = '';
        for (const s of sentences) {
            if ((current + s).length <= maxLen) {
                current += s;
            } else {
                if (current) chunks.push(current.trim());
                if (s.length > maxLen) {
                    // fallback: split long sentence
                    for (let i = 0; i < s.length; i += maxLen) {
                        chunks.push(s.slice(i, i + maxLen).trim());
                    }
                    current = '';
                } else {
                    current = s;
                }
            }
        }
        if (current) chunks.push(current.trim());

        // Prepare utterance queue
        utteranceQueueRef.current = chunks.map(chunk => new SpeechSynthesisUtterance(chunk));
        currentIndexRef.current = 0;

        // Language selection
        let targetLang = LANGUAGE_MAP[language] || 'en-IN';

        // Voice selection helper
        const selectVoice = () => {
            let selectedVoice = voices.find(v => v.lang === targetLang && v.name.includes('Google')) || voices.find(v => v.lang === targetLang);
            if (!selectedVoice && targetLang.includes('-')) {
                const shortLang = targetLang.split('-')[0];
                selectedVoice = voices.find(v => v.lang.startsWith(shortLang));
            }
            if (!selectedVoice && targetLang !== 'en-IN') {
                targetLang = 'en-IN';
                selectedVoice = voices.find(v => v.lang === 'en-IN' && v.name.includes('Google')) || voices.find(v => v.lang === 'en-IN');
            }
            return selectedVoice;
        };

        const selectedVoice = selectVoice();

        // Attach voice/lang and handlers
        utteranceQueueRef.current.forEach((utt, idx) => {
            if (selectedVoice) {
                utt.voice = selectedVoice;
                utt.lang = selectedVoice.lang;
            } else {
                utt.lang = targetLang;
            }

            utt.onstart = () => setIsSpeaking(true);
            utt.onerror = (e) => {
                console.error('TTS chunk error', e);
            };

            // chain to next
            utt.onend = () => {
                currentIndexRef.current += 1;
                if (currentIndexRef.current < utteranceQueueRef.current.length) {
                    window.speechSynthesis.speak(utteranceQueueRef.current[currentIndexRef.current]);
                } else {
                    setIsSpeaking(false);
                }
            };
        });

        // Start speaking
        if (utteranceQueueRef.current.length > 0) {
            window.speechSynthesis.speak(utteranceQueueRef.current[0]);
            setIsSpeaking(true);
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    if (!supported) return null;

    return (
        <button
            onClick={handleSpeak}
            className={`p-1.5 rounded-full transition-all duration-200 flex items-center gap-1 ${isSpeaking
                ? 'bg-emerald-100 text-emerald-700 animate-pulse ring-2 ring-emerald-400'
                : 'bg-white text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 border border-gray-100 shadow-sm'
                }`}
            title="Listen to this message"
            aria-label={isSpeaking ? "Stop listening" : "Listen to message"}
        >
            {isSpeaking ? (
                <>
                    <StopCircle className="w-4 h-4" />
                    <span className="text-[10px] font-bold">STOP</span>
                </>
            ) : (
                <>
                    <Volume2 className="w-4 h-4" />
                    <span className="text-[10px] font-bold">LISTEN</span>
                </>
            )}
        </button>
    );
}
