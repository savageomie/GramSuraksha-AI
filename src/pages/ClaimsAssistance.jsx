import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslate } from '../hooks/useTranslate';
import { Send, Mic, Shield, Loader2, PlayCircle, StopCircle, FileText, ChevronRight } from 'lucide-react';
import SpeakButton from '../components/SpeakButton';
import { useTransliteration } from '../hooks/useTransliteration';

export default function ClaimsAssistance() {
    const { user, authFetch } = useAuth();
    const { t, language } = useTranslate();
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [claimId, setClaimId] = useState(null);
    const [flowSteps, setFlowSteps] = useState([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(-1);
    const [localResponses, setLocalResponses] = useState({});
    const [localMode, setLocalMode] = useState(false);
    const [selectedScheme, setSelectedScheme] = useState(null); // 'PMFBY', 'Health', etc.
    // audio now handled by client-side SpeakButton
    const messagesEndRef = useRef(null);
    const hasStarted = useRef(false);
    const { transliterate, isTransliterating } = useTransliteration(language);

    // Hardcoded PMFBY guided flow (supports en, hi, mr)
    const HARDCODED_FLOWS = {
        en: [
            { step_id: 'when', description: 'When did the loss occur? Please provide a date (e.g. 2026-02-01).' },
            { step_id: 'type', description: 'What type of loss occurred? (hail, flood, drought, pest, fire, other)' },
            { step_id: 'location', description: 'Where did the loss occur? Please provide village / taluka / district.' },
            { step_id: 'policy', description: 'Please provide your policy number.' },
            { step_id: 'crop_area', description: 'Which crop was insured and how much area (in hectares) was affected?' },
            { step_id: 'docs', description: 'Do you have any supporting documents or photos? Please say Yes or No.' },
            { step_id: 'thanks', description: 'Thank you — we have recorded the information. Our claims team will contact you for next steps.' }
        ],
        hi: [
            { step_id: 'when', description: 'नुकसान कब हुआ? कृपया तिथि बताएं (उदा. 2026-02-01).' },
            { step_id: 'type', description: 'किस प्रकार का नुकसान हुआ? (ओले, बाढ़, सुखाड़, कीट, आग, अन्य)' },
            { step_id: 'location', description: 'नुकसान कहाँ हुआ? कृपया गाँव / तालुका / जिला बताएं।' },
            { step_id: 'policy', description: 'कृपया अपनी पॉलिसी संख्या बताएं।' },
            { step_id: 'crop_area', description: 'कौन सी फ़सल बीमित थी और कितनी जमीन (हेक्टेयर) प्रभावित हुई?' },
            { step_id: 'docs', description: 'क्या आपके पास कोई दस्तावेज़ या फोटो हैं? कृपया हाँ या नहीं कहें।' },
            { step_id: 'thanks', description: 'धन्यवाद — हमने जानकारी रिकॉर्ड कर ली है। हमारी क्लेम टीम आगे की प्रक्रिया के लिए आपसे संपर्क करेगी।' }
        ],
        mr: [
            { step_id: 'when', description: 'हानी कधी झाली? कृपया तारीख द्या (उदा. 2026-02-01).' },
            { step_id: 'type', description: 'कशाप्रकारची हानी झाली? (अलौकिक दाहक, पावसाचा कट, दुष्काळ, कीड, आग, इतर)' },
            { step_id: 'location', description: 'हानी कोठे झाली? कृपया गाव / तालुका / जिल्हा सांगा.' },
            { step_id: 'policy', description: 'कृपया आपली पॉलिसी नंबर द्या.' },
            { step_id: 'crop_area', description: 'कोणती पीक विम्याअंतर्गत होती आणि किती क्षेत्र (हेक्टर) प्रभावित झाले?' },
            { step_id: 'docs', description: 'तुमच्याकडे कोणतेही कागदपत्रे किंवा फोटो आहेत का? हो/नाही म्हणा.' },
            { step_id: 'thanks', description: 'धन्यवाद — आम्ही माहिती नोंदविली आहे. आमची क्लेम टीम पुढील प्रक्रियेकरिता संपर्क करेल.' }
        ]
    };

    // Initial Start - Only if scheme is selected and not already started
    useEffect(() => {
        if (selectedScheme && !hasStarted.current) {
            hasStarted.current = true;
            startClaimSession(selectedScheme);
        }
    }, [selectedScheme]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const startClaimSession = async (schemeName) => {
        setLoading(true);
        // If PMFBY, use local hardcoded flow so demo works without backend
        if (schemeName === 'PMFBY') {
            const lang = language && HARDCODED_FLOWS[language] ? language : 'en';
            const steps = HARDCODED_FLOWS[lang] || HARDCODED_FLOWS['en'];
            setFlowSteps(steps);
            setCurrentStepIndex(0);
            setLocalResponses({});
            setLocalMode(true);
            setClaimId('local-pmfby');
            // Add initial AI message (first question)
            addMessage('ai', steps[0].description, steps[0].step_id);
            setLoading(false);
            return;
        }
        try {
            const res = await authFetch('/claims/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scheme_name: schemeName,
                    language: language
                })
            });
            const data = await res.json();
            setClaimId(data.claim_id);

            // Add initial AI message
            if (data.steps_history && data.steps_history.length > 0) {
                const firstStep = data.steps_history[0];
                addMessage('ai', firstStep.description, firstStep.step_id);
            }
        } catch (err) {
            console.error("Failed to start claim", err);
            addMessage('ai', t('claims.server_error'));
        } finally {
            setLoading(false);
        }
    };

    const addMessage = (sender, text, stepId = null) => {
        setMessages(prev => [...prev, {
            id: Date.now(),
            sender,
            text,
            stepId
        }]);
    };

    const handleSend = async () => {
        if (!input.trim() || !claimId) return;

        const finalContent = await transliterate(input);
        setInput('');
        addMessage('user', finalContent);
        setLoading(true);

        // Local flow handling (PMFBY)
        if (localMode && claimId === 'local-pmfby') {
            try {
                const idx = currentStepIndex;
                const currentStep = flowSteps[idx];
                // store response
                setLocalResponses(prev => ({ ...prev, [currentStep?.step_id || `step${idx}`]: finalContent }));

                // move to next step
                const nextIndex = idx + 1;
                if (nextIndex < flowSteps.length) {
                    const nextStep = flowSteps[nextIndex];
                    // small delay to mimic thinking
                    setTimeout(() => {
                        addMessage('ai', nextStep.description, nextStep.step_id);
                        setCurrentStepIndex(nextIndex);
                        setLoading(false);
                    }, 500);
                } else {
                    // flow complete
                    setTimeout(() => {
                        addMessage('ai', t('claims.local_complete') || 'Thank you, your claim information has been recorded. Our team will contact you soon.');
                        setCurrentStepIndex(nextIndex);
                        setLoading(false);
                        // keep localMode true until user changes scheme or resets
                    }, 500);
                }
            } catch (err) {
                console.error('Local flow error', err);
                addMessage('error', t('claims.general_error'));
                setLoading(false);
            }

            return;
        }

        // Fallback to server-driven flow
        try {
            const res = await authFetch('/claims/next', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    claim_id: claimId,
                    user_input: finalContent,
                    language: language
                })
            });
            const data = await res.json();
            addMessage('ai', data.description, data.step_id);
        } catch (err) {
            addMessage('error', t('claims.general_error'));
        } finally {
            setLoading(false);
        }
    };

    // Removed server-side audio call and use SpeakButton for client TTS (Web Speech API)

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-50">
            {/* Header */}
            <div className="bg-white px-4 py-3 border-b flex items-center gap-3 shadow-sm z-10">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                    <h1 className="font-bold text-gray-900 leading-tight">{t('claims.assistant_title')}</h1>
                    <p className="text-xs text-gray-500">{selectedScheme || t('claims.select_scheme_placeholder')} • {t('claims.guide_mode')}</p>
                </div>
                {selectedScheme && (
                    <button
                        onClick={() => {
                            setSelectedScheme(null);
                            setMessages([]);
                            setClaimId(null);
                            hasStarted.current = false;
                            // reset any local/demo flow state
                            setFlowSteps([]);
                            setCurrentStepIndex(-1);
                            setLocalResponses({});
                            setLocalMode(false);
                        }}
                        className="ml-auto text-xs font-bold text-rose-600 px-3 py-1.5 bg-rose-50 rounded-lg"
                    >
                        {t('claims.change_scheme')}
                    </button>
                )}
            </div>

            {!selectedScheme ? (
                /* Scheme Selection UI */
                <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-xl font-bold text-gray-900">{t('claims.selection_title')}</h2>
                        <p className="text-sm text-gray-500">{t('claims.selection_desc')}</p>
                    </div>

                    <div className="w-full max-sm:px-4 max-w-sm space-y-3">
                        {[
                            { id: 'PMFBY', name: t('schemes.pmfby.name'), desc: t('schemes.pmfby.subtitle'), icon: '🌾' },
                            { id: 'Health', name: t('schemes.pmjay.name'), desc: t('schemes.pmjay.subtitle'), icon: '🏥' },
                            { id: 'Life', name: t('schemes.pmjjby.name'), desc: t('schemes.pmjjby.subtitle'), icon: '🛡️' }
                        ].map(s => (
                            <button
                                key={s.id}
                                onClick={() => setSelectedScheme(s.id)}
                                className="w-full flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-rose-500 hover:shadow-md transition-all text-left group"
                            >
                                <div className="text-2xl w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-rose-50 transition-colors">
                                    {s.icon}
                                </div>
                                <div className="flex-1">
                                    <div className="font-bold text-gray-900">{s.name}</div>
                                    <div className="text-xs text-gray-500">{s.desc}</div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-rose-500" />
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    {/* Chat Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${msg.sender === 'user'
                                        ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-tr-none'
                                        : 'bg-white border border-gray-100 rounded-tl-none text-gray-800'
                                        }`}
                                >
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                                    {/* AI Message Actions */}
                                    {msg.sender === 'ai' && (
                                        <div className="mt-3 pt-3 border-t border-gray-100 flex justify-end">
                                            <SpeakButton text={msg.text} language={language} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-100 flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                                    <span className="text-xs text-gray-400">{t('claims.thinking')}</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t safe-area-bottom">
                        <div className="flex items-center gap-2">
                            <button className="p-3 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
                                <Mic className="w-5 h-5" />
                            </button>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={async (e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder={isTransliterating ? "Converting..." : t('claims.chat_placeholder')}
                                disabled={loading}
                                className="flex-1 bg-gray-50 border-0 rounded-full px-5 py-3 focus:ring-2 focus:ring-rose-500 focus:bg-white transition-all outline-none placeholder:text-gray-400"
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || loading}
                                className="p-3 rounded-full bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-rose-200 transition-all transform active:scale-95"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
