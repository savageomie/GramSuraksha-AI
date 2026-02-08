import React, { useContext } from 'react';
import { Check, ChevronRight, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LanguageContext } from '../context/LanguageContext';
import { useTranslate } from '../hooks/useTranslate';

export default function LanguageSelection() {
    const navigate = useNavigate();
    const { setLanguage } = useContext(LanguageContext);
    const { t } = useTranslate();

    const handleLanguageSelect = (lang) => {
        setLanguage(lang);
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 px-4 py-8">
            <div className="w-full max-w-[420px]">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-emerald-100/50">

                    {/* Header Icon */}
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg ring-4 ring-emerald-50">
                            <Globe className="w-9 h-9 text-white" strokeWidth={2.5} />
                        </div>
                    </div>

                    {/* Title */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            {t("lang_select.title")}
                        </h1>
                        <p className="text-sm text-gray-500">
                            {t("lang_select.subtitle")}
                        </p>
                    </div>

                    {/* Language Options */}
                    <div className="space-y-4 mb-6">

                        {/* Hindi Option */}
                        <button
                            onClick={() => handleLanguageSelect('hi')}
                            className="group w-full h-16 flex items-center justify-between px-6 rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 hover:border-emerald-500 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl group-hover:shadow-md transition-shadow">
                                    🇮🇳
                                </div>
                                <div className="text-left">
                                    <div className="text-lg font-bold text-gray-900">Hindi</div>
                                    <div className="text-sm text-gray-600 font-semibold">हिन्दी</div>
                                </div>
                            </div>
                            <ChevronRight className="w-6 h-6 text-emerald-500 group-hover:translate-x-1 transition-transform" />
                        </button>

                        {/* Marathi Option */}
                        <button
                            onClick={() => handleLanguageSelect('mr')}
                            className="group w-full h-16 flex items-center justify-between px-6 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-teal-200 hover:border-teal-500 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl group-hover:shadow-md transition-shadow">
                                    🇮🇳
                                </div>
                                <div className="text-left">
                                    <div className="text-lg font-bold text-gray-900">Marathi</div>
                                    <div className="text-sm text-gray-600 font-semibold">मराठी</div>
                                </div>
                            </div>
                            <ChevronRight className="w-6 h-6 text-teal-500 group-hover:translate-x-1 transition-transform" />
                        </button>

                        {/* English Option */}
                        <button
                            onClick={() => handleLanguageSelect('en')}
                            className="group w-full h-16 flex items-center justify-between px-6 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-500 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl group-hover:shadow-md transition-shadow">
                                    🇬🇧
                                </div>
                                <div className="text-left">
                                    <div className="text-lg font-bold text-gray-900">English</div>
                                    <div className="text-sm text-gray-600 font-semibold">English</div>
                                </div>
                            </div>
                            <ChevronRight className="w-6 h-6 text-blue-500 group-hover:translate-x-1 transition-transform" />
                        </button>

                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="px-3 bg-white text-gray-400 font-medium">
                                More languages coming soon
                            </span>
                        </div>
                    </div>

                    {/* Footer Info */}
                    <div className="text-center space-y-2">
                        <p className="text-xs text-gray-500">
                            {t("lang_select.change_anytime")}
                        </p>
                        <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 font-semibold">
                            <Check className="w-4 h-4" />
                            <span>{t("lang_select.works_offline")}</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
