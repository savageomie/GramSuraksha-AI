import React, { useState } from 'react';
import { FileText, Upload, CheckCircle, XCircle, Lightbulb, Volume2, Sparkles, AlertTriangle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslate } from '../hooks/useTranslate';

export default function PolicySimplifier() {
    const navigate = useNavigate();
    const { t, language } = useTranslate();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [audioLoading, setAudioLoading] = useState(false);
    const [audioError, setAudioError] = useState("");

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        if (selectedFile.type !== "application/pdf") {
            setError("Please upload a PDF file.");
            return;
        }

        setFile(selectedFile);
        setError("");

        // Auto-upload on select
        await handleUpload(selectedFile);
    };

    const handleUpload = async (pdfFile) => {
        setLoading(true);
        setResult(null);

        const formData = new FormData();
        formData.append("file", pdfFile);
        formData.append("language", language); // Send selected language

        try {
            const response = await fetch('/policy/simplify', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || "Analysis failed");
            }

            const data = await response.json();
            setResult(data);
        } catch (err) {
            console.error(err);
            setError(err.message || "Something went wrong during analysis.");
        } finally {
            setLoading(false);
        }
    };

    const handlePlayAudio = async () => {
        if (!result) return;
        setAudioLoading(true);
        setAudioError("");

        // Aggregate full text for TTS
        let fullText = "";

        // 1. Simple Explanation
        if (result.simple_explanation) {
            fullText += result.simple_explanation + ". ";
        }

        // 2. Summary & Benefits
        if ((result.summary && result.summary.length > 0) || (result.benefits && result.benefits.length > 0)) {
            fullText += t("simplifier.summary_title") + ". ";
            result.summary?.forEach(item => fullText += item + ". ");
            result.benefits?.forEach(item => fullText += item + ". ");
        }

        // 3. Exclusions & Risks
        if ((result.exclusions && result.exclusions.length > 0) || (result.risk_flags && result.risk_flags.length > 0)) {
            fullText += t("simplifier.exclusions_title") + ". ";
            result.exclusions?.forEach(item => fullText += item + ". ");
            result.risk_flags?.forEach(item => fullText += item + ". ");
        }

        if (!fullText.trim()) return;

        try {
            const response = await fetch('/policy/audio', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: fullText,
                    language: language
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to generate audio");
            }

            const blob = await response.blob();
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            audio.play();
        } catch (err) {
            console.error("Audio playback error:", err);
            setAudioError("Unable to play audio. Please try again.");
        } finally {
            setAudioLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-green-50 to-white px-4 py-8 pb-32">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-emerald-100/50">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg mb-4">
                            <FileText className="w-9 h-9 text-white" strokeWidth={2.5} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                            {t("simplifier.title")}
                        </h1>
                        <p className="text-sm text-gray-500 leading-relaxed">
                            {t("simplifier.subtitle")}
                        </p>
                    </div>

                    {/* Section 1: Upload Area */}
                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-900 mb-3">
                            {t("simplifier.step1")}
                        </label>
                        <div className="relative group">
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                disabled={loading}
                            />
                            <div className={`border-3 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${file ? 'border-emerald-400 bg-emerald-50/30' : 'border-gray-300 bg-gradient-to-br from-gray-50 to-white hover:border-emerald-400 hover:bg-emerald-50/30'}`}>
                                <div className="flex flex-col items-center gap-3">
                                    {loading ? (
                                        <div className="w-16 h-16 rounded-xl bg-emerald-100 flex items-center justify-center animate-pulse">
                                            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
                                        </div>
                                    ) : (
                                        <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                                            <Upload className={`w-8 h-8 transition-colors ${file ? 'text-emerald-600' : 'text-gray-400 group-hover:text-emerald-600'}`} />
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-base font-semibold text-gray-700 mb-1">
                                            {file ? file.name : t("simplifier.upload_text")}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {loading ? "Analyzing..." : t("simplifier.drag_drop")}
                                        </p>
                                    </div>
                                    {!file && (
                                        <div className="flex gap-2 text-xs text-gray-400">
                                            <span className="px-2 py-1 bg-white rounded border border-gray-200">{t("simplifier.pdf_hint")}</span>
                                            <span className="px-2 py-1 bg-white rounded border border-gray-200">{t("simplifier.size_hint")}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Success State Overlay if file exists and not loading ?? Maybe just keep the main view clean */}
                        </div>
                        {error && (
                            <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                                <AlertTriangle className="w-4 h-4" /> {error}
                            </p>
                        )}
                    </div>

                    {/* Rendering Results */}
                    {result && (
                        <>
                            {/* Processing Banner - Shows success when result is present */}
                            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center gap-3 animate-fade-in-up">
                                <Sparkles className="w-5 h-5 text-blue-600" />
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-blue-900">{t("simplifier.processing_complete")}</p>
                                    <p className="text-xs text-blue-700">{t("simplifier.processing_desc")}</p>
                                </div>
                            </div>

                            {/* Section 2: Summary */}
                            <div className="mb-6 animate-fade-in-up delay-100">
                                <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-6 border border-emerald-200 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                                            <CheckCircle className="w-5 h-5 text-white" strokeWidth={2.5} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">{t("simplifier.summary_title")}</h3>
                                    </div>
                                    <ul className="space-y-3">
                                        {result.summary.map((item, idx) => (
                                            <li key={`sum-${idx}`} className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                    <span className="text-white text-xs font-bold">{idx + 1}</span>
                                                </div>
                                                <p className="text-sm text-gray-700 leading-relaxed">
                                                    {item}
                                                </p>
                                            </li>
                                        ))}
                                        {result.benefits.map((item, idx) => (
                                            <li key={`ben-${idx}`} className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                    <span className="text-white text-xs font-bold">{result.summary.length + idx + 1}</span>
                                                </div>
                                                <p className="text-sm text-gray-700 leading-relaxed">
                                                    <strong>Benefit:</strong> {item}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Section 3: Exclusions & Risks */}
                            <div className="mb-6 animate-fade-in-up delay-200">
                                <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 border border-red-200 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center">
                                            <AlertTriangle className="w-5 h-5 text-white" strokeWidth={2.5} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">{t("simplifier.exclusions_title")}</h3>
                                        <span className="ml-auto text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                                            Important
                                        </span>
                                    </div>
                                    <ul className="space-y-3">
                                        {result.exclusions.map((item, idx) => (
                                            <li key={`ex-${idx}`} className="flex items-start gap-3">
                                                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                                                <p className="text-sm text-gray-700 leading-relaxed">
                                                    <strong className="text-red-700">Not Covered:</strong> {item}
                                                </p>
                                            </li>
                                        ))}
                                        {result.risk_flags.map((item, idx) => (
                                            <li key={`risk-${idx}`} className="flex items-start gap-3">
                                                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                                                <p className="text-sm text-gray-700 leading-relaxed">
                                                    <strong className="text-orange-700">Risk Flag:</strong> {item}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Section 4: Simple Explanation */}
                            <div className="mb-6 animate-fade-in-up delay-300">
                                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-6 border border-amber-200 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                                            <Lightbulb className="w-5 h-5 text-white" strokeWidth={2.5} />
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">{t("simplifier.explain_like_5")}</h3>
                                    </div>
                                    <div className="bg-white rounded-xl p-4 border border-amber-200">
                                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                                            {result.simple_explanation}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 5: Audio Button */}
                            <div className="mb-6">
                                <button
                                    onClick={handlePlayAudio}
                                    disabled={audioLoading}
                                    className={`w-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-600 hover:via-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 ${audioLoading ? 'opacity-75 cursor-not-allowed' : ''}`}>

                                    {audioLoading ? (
                                        <>
                                            <Loader2 className="w-6 h-6 animate-spin" />
                                            <span className="text-lg">Generating Audio...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Volume2 className="w-6 h-6" strokeWidth={2.5} />
                                            <span className="text-lg">{t("simplifier.play_audio")}</span>
                                        </>
                                    )}
                                    <span className="text-xs opacity-80">(BETA)</span>
                                </button>
                                <p className="text-center text-xs text-gray-400 mt-2">
                                    {t("simplifier.listen_hint")}
                                </p>
                                {audioError && (
                                    <p className="mt-2 text-sm text-red-600 flex items-center justify-center gap-1 animate-pulse">
                                        <AlertTriangle className="w-4 h-4" /> {audioError}
                                    </p>
                                )}
                            </div>
                        </>
                    )}

                    {/* Footer Actions */}
                    <div className="flex gap-3 mt-8">
                        <button className="flex-1 bg-white border-2 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all">
                            {t("simplifier.download")}
                        </button>
                        <button className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all">
                            {t("simplifier.save")}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
