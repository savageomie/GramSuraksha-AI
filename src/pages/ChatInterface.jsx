import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Mic, Send, Bot, User, Square, Loader2 } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';
import SpeakButton from '../components/SpeakButton';
import { useTransliteration } from '../hooks/useTransliteration';

export default function ChatInterface() {
    const { t, language } = useTranslate();
    const [messages, setMessages] = useState([
        {
            id: 1,
            type: 'bot',
            text: t("chat.welcome_msg"),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { transliterate, isTransliterating } = useTransliteration(language);

    // Voice State
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const messagesEndRef = useRef(null);
    const location = useLocation();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Handle Voice Data from separate screen (if used)
    useEffect(() => {
        if (location.state?.voiceData) {
            const { transcript, ai_response } = location.state.voiceData;
            addMessage('user', transcript || "(Audio Message)");
            addMessage('bot', ai_response);
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    const addMessage = (type, text) => {
        const msg = {
            id: Date.now() + Math.random(),
            type,
            text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, msg]);
    };

    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        // Transliterate last word if needed before sending
        const finalContent = await transliterate(inputText);
        addMessage('user', finalContent);
        setInputText('');
        setIsLoading(true);

        try {
            const response = await fetch('/chat/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: finalContent, language: language }),
            });

            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            addMessage('bot', data.reply);
        } catch (error) {
            console.error('Error:', error);
            addMessage('bot', 'Sorry, I am having trouble connecting. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // --- Inline Voice Logic ---

    const toggleRecording = async () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                processAudio(blob);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Mic Access Error:", err);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsLoading(true); // Show typing indicator while processing voice
        }
    };

    const processAudio = async (audioBlob) => {
        try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'chat_recording.webm');
            formData.append('language', language); // Send current app language explicitly

            const response = await fetch('/voice/chat', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('Voice API failed');

            const data = await response.json();
            // data = { transcript, language, intent, ai_response, confidence }

            addMessage('user', data.transcript || "(Audio Message)");
            addMessage('bot', data.ai_response);

        } catch (err) {
            console.error("Voice Processing Error:", err);
            addMessage('bot', "Sorry, I couldn't hear that clearly. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = async (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <div className="h-screen flex flex-col bg-gradient-to-b from-emerald-50 to-green-50">

            {/* Header */}
            <div className="bg-white shadow-md px-4 py-4 flex items-center justify-between border-b border-emerald-100">
                <div className="flex items-center gap-3 flex-1 justify-center">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-md">
                        <Bot className="w-6 h-6 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900">{t("chat.header")}</h1>
                        <p className="text-xs text-emerald-600 font-medium">● {t("chat.status")}</p>
                    </div>
                </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
                {messages.map((message) => (
                    <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                        <div className={`flex items-end gap-2 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            {message.type === 'bot' && (
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-sm flex-shrink-0">
                                    <Bot className="w-5 h-5 text-white" strokeWidth={2.5} />
                                </div>
                            )}
                            {message.type === 'user' && (
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center shadow-sm flex-shrink-0">
                                    <User className="w-5 h-5 text-white" strokeWidth={2.5} />
                                </div>
                            )}
                            <div className="flex flex-col">
                                <div className={`px-4 py-3 rounded-2xl shadow-md ${message.type === 'user' ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-br-sm' : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100'}`}>
                                    <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                                </div>

                                <div className={`flex items-center gap-2 mt-1 px-1 ${message.type === 'user' ? 'justify-end' : 'justify-between'}`}>
                                    <span className="text-xs text-gray-400">{message.time}</span>

                                    {/* TTS Button for Bot Messages */}
                                    {message.type === 'bot' && (
                                        <SpeakButton text={message.text} language={language} />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Loading/Recording Indicator */}
                {(isLoading || isRecording) && (
                    <div className="flex justify-start">
                        <div className="flex items-end gap-2 max-w-[80%]">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-sm">
                                <Bot className="w-5 h-5 text-white" strokeWidth={2.5} />
                            </div>
                            <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white shadow-md border border-gray-100">
                                <div className="flex gap-2 items-center text-sm text-gray-500">
                                    {isRecording ? (
                                        <>
                                            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                            Listening...
                                        </>
                                    ) : (
                                        <>
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                            <span className="ml-2">{t('chat.thinking') || 'Thinking...'}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Bottom Input Bar */}
            <div className="bg-white border-t border-emerald-100 px-4 py-3 shadow-lg">
                <div className="flex items-center gap-3 max-w-4xl mx-auto">
                    <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-full px-5 py-3 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={isRecording ? "Listening..." : t("chat.placeholder")}
                            className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400 text-sm"
                            disabled={isLoading || isRecording}
                        />
                        <Send
                            onClick={handleSendMessage}
                            className={`w-5 h-5 transition-colors cursor-pointer ${isLoading || !inputText.trim() ? 'text-gray-300' : 'text-emerald-600 hover:text-emerald-700'}`}
                        />
                    </div>

                    {/* Mic Button with Recording State */}
                    <button
                        onClick={toggleRecording}
                        disabled={isLoading && !isRecording} // Disable if processing, but enabled if recording (to stop)
                        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 
                            ${isRecording
                                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                                : 'bg-gradient-to-br from-emerald-500 to-green-600 hover:scale-110 active:scale-95'
                            } ${isLoading && !isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isRecording ? (
                            <Square className="w-5 h-5 text-white fill-current" />
                        ) : (
                            <Mic className="w-6 h-6 text-white" strokeWidth={2.5} />
                        )}
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out; }
            `}</style>
        </div>
    );
}
