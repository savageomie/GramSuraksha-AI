import React from "react";
import { Shield, Globe, Wifi, WifiOff, Mic, FileText, HandHelping, Languages } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslate } from '../hooks/useTranslate';

export default function Welcome() {
    const navigate = useNavigate();
    const { t } = useTranslate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 px-4 py-8">
            <div className="w-full max-w-[420px]">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 overflow-hidden border border-emerald-100/50">

                    {/* Header: logo + title + language selector */}
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-start gap-3 flex-1">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg ring-4 ring-emerald-50">
                                <Shield className="w-8 h-8 text-white" strokeWidth={2.5} />
                            </div>
                            <div className="flex-1">
                                <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-emerald-800 to-green-700 bg-clip-text text-transparent leading-tight">
                                    {t("app_name")}
                                </h1>
                                <p className="text-sm text-gray-600 mt-1 leading-snug">
                                    {t("tagline")}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 ml-3">
                            <button className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white font-semibold shadow-sm hover:bg-emerald-600 transition-colors">
                                हिं
                            </button>
                            <button className="text-xs px-2.5 py-1.5 rounded-lg bg-white ring-1 ring-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
                                मर
                            </button>
                            <button className="text-xs px-2.5 py-1.5 rounded-lg bg-white ring-1 ring-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors">
                                EN
                            </button>
                        </div>
                    </div>

                    {/* Illustration / hero */}
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-6 border border-emerald-100 mb-6">
                        <div className="bg-white rounded-xl shadow-md p-6 mb-4">
                            <div className="flex items-center justify-center gap-4 mb-3">
                                <div className="bg-emerald-100 p-3 rounded-full animate-pulse">
                                    <Mic className="w-6 h-6 text-emerald-600" />
                                </div>
                                <div className="bg-green-100 p-3 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}>
                                    <FileText className="w-6 h-6 text-green-600" />
                                </div>
                                <div className="bg-teal-100 p-3 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}>
                                    <HandHelping className="w-6 h-6 text-teal-600" />
                                </div>
                            </div>
                        </div>
                        <p className="text-center text-sm text-gray-700 leading-relaxed">
                            {t("hero_desc")}
                        </p>
                    </div>

                    {/* Features */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="group hover:scale-[1.02] transition-transform cursor-pointer">
                            <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border border-emerald-100 h-full">
                                <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center text-emerald-600 group-hover:shadow-md transition-shadow">
                                    <Languages className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-emerald-900">{t("features.local_lang")}</div>
                                    <div className="text-xs text-gray-600 mt-0.5">{t("features.local_lang_desc")}</div>
                                </div>
                            </div>
                        </div>

                        <div className="group hover:scale-[1.02] transition-transform cursor-pointer">
                            <div className="flex items-start gap-3 p-4 bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl border border-teal-100 h-full">
                                <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center text-teal-600 group-hover:shadow-md transition-shadow">
                                    <WifiOff className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-teal-900">{t("features.offline")}</div>
                                    <div className="text-xs text-gray-600 mt-0.5">{t("features.offline_desc")}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Additional Features Pills */}
                    <div className="flex flex-wrap gap-2 justify-center mb-6">
                        <span className="px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-emerald-700 border border-emerald-200 shadow-sm">
                            🎤 {t("features.voice")}
                        </span>
                        <span className="px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-green-700 border border-green-200 shadow-sm">
                            📄 {t("features.pdf")}
                        </span>
                        <span className="px-3 py-1.5 bg-white rounded-full text-xs font-semibold text-teal-700 border border-teal-200 shadow-sm">
                            🎯 {t("features.smart_rec")}
                        </span>
                    </div>

                    {/* CTA */}
                    <button
                        onClick={() => navigate('/language')}
                        className="w-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-600 hover:via-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] text-lg mb-4"
                    >
                        {t("buttons.get_started")} →
                    </button>

                    <div className="text-center text-xs text-gray-500">
                        {t("welcome_footer")}
                    </div>
                </div>
            </div>
        </div>
    );
}
