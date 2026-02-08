import React, { useState, useRef, useEffect } from 'react';
import { Mic, MessageSquare, Volume2, Square, Loader2, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslate } from '../hooks/useTranslate';

export default function VoiceIntroScreen() {
    const navigate = useNavigate();
    const { t } = useTranslate();
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    // --- Recording Logic ---

    const startRecording = async () => {
        setError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                console.log("🎤 [FRONTEND] Recording stopped. Blob size:", blob.size);
                chunksRef.current = []; // Reset chunks
                processAudio(blob);

                // Stop all tracks to release mic
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            console.log("🎤 [FRONTEND] Recording started...");
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            setError("Could not access microphone. Please allow permissions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsProcessing(true);
        }
    };

    const processAudio = async (audioBlob) => {
        try {
            const formData = new FormData();
            // Append with a filename that has an extension (backend uses this to infer format if needed)
            formData.append('file', audioBlob, 'recording.webm');

            const response = await fetch('/voice/chat', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Voice processing failed');
            }

            const data = await response.json();
            // Expected data: { transcript, language, intent, ai_response, confidence }

            // Navigate to Recommendations or Chat based on intent/response
            // For now, let's go to a result view or pass state to Chat
            // We'll pass the full context to ChatInterface
            navigate('/chat', { state: { voiceData: data } });

        } catch (err) {
            console.error("API Error:", err);
            setError("Something went wrong. Please try again.");
            setIsProcessing(false);
        }
    };

    // --- UI Logic ---

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 via-green-50 to-white px-4 py-8">
            <div className="w-full max-w-[420px]">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-emerald-100/50">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 leading-tight">
                            {isProcessing ? t("voice.processing") : t("voice.title_start")}
                            {!isProcessing && <br />}
                            {!isProcessing && t("voice.title_end")}
                        </h1>
                        <p className="text-base text-gray-500 leading-relaxed">
                            {isProcessing ? t("voice.processing") : t("voice.subtitle_start")}
                        </p>
                    </div>

                    {/* Voice Interaction Area */}
                    <div className="flex justify-center mb-8">
                        <div className="relative">

                            {/* Animation Rings */}
                            {isRecording && (
                                <>
                                    <div className="absolute inset-0 rounded-full bg-red-200/30 animate-ping"></div>
                                    <div className="absolute inset-0 rounded-full bg-red-100/50 animate-pulse"></div>
                                </>
                            )}

                            {isProcessing && (
                                <div className="absolute inset-0 rounded-full bg-emerald-100/50 animate-spin-slow"></div>
                            )}

                            {/* Main Button */}
                            <button
                                onClick={isRecording ? stopRecording : startRecording}
                                disabled={isProcessing}
                                className={`relative w-28 h-28 rounded-full shadow-2xl flex items-center justify-center transform transition-all duration-300 ring-8 
                                    ${isRecording
                                        ? 'bg-red-500 ring-red-50 hover:scale-105'
                                        : isProcessing
                                            ? 'bg-gray-100 ring-gray-50 cursor-not-allowed'
                                            : 'bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 ring-emerald-50 hover:scale-110 active:scale-95'
                                    }`}
                            >
                                {isProcessing ? (
                                    <Loader2 className="w-12 h-12 text-emerald-600 animate-spin" />
                                ) : isRecording ? (
                                    <Square className="w-10 h-10 text-white fill-current" />
                                ) : (
                                    <Mic className="w-12 h-12 text-white" strokeWidth={2.5} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Status / Error Message */}
                    <div className="text-center mb-6 h-6">
                        {error && (
                            <span className="text-sm font-semibold text-red-500 flex items-center justify-center gap-2">
                                <RefreshCw className="w-3 h-3" /> {error}
                            </span>
                        )}
                        {!error && !isRecording && !isProcessing && (
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full border border-emerald-200">
                                <Volume2 className="w-4 h-4 text-emerald-600" />
                                <span className="text-sm font-semibold text-emerald-700">
                                    {t("voice.tap_hint")}
                                </span>
                            </div>
                        )}
                        {isRecording && (
                            <span className="text-sm font-semibold text-red-500 animate-pulse">
                                {t("voice.listening")}
                            </span>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-4 bg-white text-gray-400 font-medium uppercase tracking-wide">
                                or
                            </span>
                        </div>
                    </div>

                    {/* Text Chat Button */}
                    <button
                        onClick={() => navigate('/chat')}
                        disabled={isRecording || isProcessing}
                        className="group w-full h-14 flex items-center justify-center gap-3 px-6 rounded-xl bg-white border-2 border-emerald-300 hover:bg-emerald-50 hover:border-emerald-500 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <MessageSquare className="w-5 h-5 text-emerald-600 group-hover:text-emerald-700" />
                        <span className="text-base font-semibold text-emerald-700 group-hover:text-emerald-800">
                            {t("buttons.text_chat")}
                        </span>
                    </button>

                    {/* Footer Tip */}
                    <div className="mt-6 text-center">
                        <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">
                            {t("voice.footer")}
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}
