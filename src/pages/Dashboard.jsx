import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MessageSquare, Shield, ClipboardList, FileText, UserCircle, ChevronRight, Users, LogOut } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';
import { useAuth } from '../contexts/AuthContext';

export default function Dashboard() {
    const navigate = useNavigate();
    const { t } = useTranslate();
    const { logout } = useAuth();

    // Feature Cards Configuration
    const features = [
        {
            id: 'voice',
            title: t("voice.title_start") || "Voice Assistant",
            desc: t("dashboard.voice_desc"),
            icon: Mic,
            color: "emerald",
            path: "/voice-intro"
        },
        {
            id: 'chat',
            title: t("nav.assistant") || "Chat Assistant",
            desc: t("dashboard.chat_desc"),
            icon: MessageSquare,
            color: "blue",
            path: "/chat"
        },
        {
            id: 'claims',
            title: t("claims.title"),
            desc: t("dashboard.claims_desc"),
            icon: Shield,
            color: "rose",
            path: "/assist"
        },
        {
            id: 'survey',
            title: t("nav.survey") || "Household Survey",
            desc: t("dashboard.survey_desc"),
            icon: ClipboardList,
            color: "amber",
            path: "/survey"
        },
        {
            id: 'policy',
            title: t("simplifier.title"),
            desc: t("dashboard.policy_desc"),
            icon: FileText,
            color: "purple",
            path: "/policy-simplifier"
        },
        {
            id: 'plans',
            title: t("nav.plans") || "Insurance Plans",
            desc: t("dashboard.plans_desc"),
            icon: Shield,
            color: "rose",
            path: "/recommendations"
        },
        {
            id: 'kyc',
            title: t("dashboard.kyc_title"),
            desc: t("dashboard.kyc_desc"),
            icon: UserCircle,
            color: "teal",
            path: "/kyc"
        },
        {
            id: 'admin',
            title: t("admin.title"),
            desc: t("dashboard.admin_desc"),
            icon: Users,
            color: "gray",
            path: "/admin"
        }
    ];

    // Color mappings for dynamic styles
    const getColorClasses = (color) => {
        const maps = {
            emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:border-emerald-500",
            blue: "bg-blue-50 text-blue-600 border-blue-100 group-hover:border-blue-500",
            rose: "bg-rose-50 text-rose-600 border-rose-100 group-hover:border-rose-500",
            amber: "bg-amber-50 text-amber-600 border-amber-100 group-hover:border-amber-500",
            purple: "bg-purple-50 text-purple-600 border-purple-100 group-hover:border-purple-500",
            teal: "bg-teal-50 text-teal-600 border-teal-100 group-hover:border-teal-500",
            gray: "bg-gray-50 text-gray-600 border-gray-100 group-hover:border-gray-500",
        };
        return maps[color] || maps.emerald;
    };

    return (
        <div className="p-4 pb-24 min-h-screen bg-gray-50/50">
            {/* Header Section */}
            <div className="mb-6 mt-2 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900">
                        {t('nav.home')}
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {t('tagline')}
                    </p>
                </div>
                <button
                    onClick={logout}
                    className="p-2.5 rounded-2xl bg-white shadow-sm border border-gray-100 text-gray-400 hover:text-rose-500 transition-colors"
                    title="Logout"
                >
                    <LogOut className="w-5 h-5" />
                </button>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-2 gap-4">
                {features.map((feature) => (
                    <button
                        key={feature.id}
                        onClick={() => navigate(feature.path)}
                        className={`group p-4 rounded-2xl border-2 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md text-left flex flex-col justify-between h-40 ${getColorClasses(feature.color)} bg-white`}
                    >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${feature.color === 'emerald' ? 'bg-emerald-100' : `bg-${feature.color}-100`}`}>
                            <feature.icon className="w-6 h-6" />
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">
                                {feature.title}
                            </h3>
                            <p className="text-[10px] font-medium text-gray-500 leading-tight">
                                {feature.desc}
                            </p>
                        </div>

                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                    </button>
                ))}
            </div>

            {/* Quick Action Banner */}
            <div className="mt-8 bg-gradient-to-r from-emerald-600 to-green-600 rounded-2xl p-5 shadow-lg text-white relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="font-bold text-lg mb-1">{t('dashboard.urgent_title')}</h3>
                    <p className="text-emerald-100 text-xs mb-3">{t('dashboard.urgent_desc')}</p>
                    <button
                        onClick={() => navigate('/voice-intro')}
                        className="bg-white text-emerald-700 text-xs font-bold px-4 py-2 rounded-lg shadow-sm hover:bg-emerald-50 transition-colors"
                    >
                        {t('dashboard.urgent_btn')}
                    </button>
                </div>
                <Mic className="absolute -bottom-4 -right-4 w-24 h-24 text-emerald-500/30 rotate-12" />
            </div>
        </div>
    );
}
