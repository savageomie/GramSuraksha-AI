import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Shield, CheckCircle, FileText, IndianRupee, Users, Clock, ArrowRight, ExternalLink } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';

export default function SchemeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { t } = useTranslate();

    // Scroll to top on load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    // Helper to safety get array from translation
    const getList = (key) => {
        const val = t(key);
        return Array.isArray(val) ? val : [];
    };

    // Scheme Data Mapping
    const getSchemeData = (key) => {
        return {
            name: t(`schemes.${key}.name`),
            subtitle: t(`schemes.${key}.subtitle`),
            tagline: t(`schemes.${key}.tagline`),
            overview: t(`schemes.${key}.overview`),
            benefits: getList(`schemes.${key}.benefits`),
            eligibility: getList(`schemes.${key}.eligibility`),
            documents: getList(`schemes.${key}.documents`),
            process: getList(`schemes.${key}.process`),
            color: key === 'pmjay' ? 'emerald' : key === 'pmfby' ? 'green' : 'teal',
            website: key === 'pmjay' ? "https://beneficiary.nha.gov.in" :
                key === 'pmfby' ? "https://pmfby.gov.in/" :
                    "https://financialservices.gov.in/beta/en/pmjjby"
        };
    };

    // Normalize ID to lowercase to match keys
    const schemeKey = (id) => {
        const key = id?.toLowerCase();
        if (key.includes('pmjay') || key.includes('ayushman') || key.includes('health')) return 'pmjay';
        if (key.includes('pmfby') || key.includes('fasal') || key.includes('crop')) return 'pmfby';
        return 'pmjjby'; // Default fallback
    };

    const schemeId = schemeKey(id);
    const scheme = getSchemeData(schemeId);

    if (!scheme) return <div>Scheme Not Found</div>;

    const getThemeClasses = (color) => {
        const themes = {
            emerald: {
                headerBg: "bg-emerald-600",
                iconText: "text-emerald-600",
                subText: "text-emerald-100",
                badgeBorder: "border-emerald-500",
                sectionTitle: "text-emerald-600",
                bullet: "bg-emerald-500",
                button: "bg-emerald-600",
                lightBg: "bg-emerald-50/50",
                lightText: "text-emerald-800",
                border: "border-emerald-200"
            },
            green: {
                headerBg: "bg-green-600",
                iconText: "text-green-600",
                subText: "text-green-100",
                badgeBorder: "border-green-500",
                sectionTitle: "text-green-600",
                bullet: "bg-green-500",
                button: "bg-green-600",
                lightBg: "bg-green-50/50",
                lightText: "text-green-800",
                border: "border-green-200"
            },
            teal: {
                headerBg: "bg-teal-600",
                iconText: "text-teal-600",
                subText: "text-teal-100",
                badgeBorder: "border-teal-500",
                sectionTitle: "text-teal-600",
                bullet: "bg-teal-500",
                button: "bg-teal-600",
                lightBg: "bg-teal-50/50",
                lightText: "text-teal-800",
                border: "border-teal-200"
            }
        };
        return themes[color] || themes.emerald;
    };

    const theme = getThemeClasses(scheme.color);

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Hero Section */}
            <div className={`${theme.headerBg} text-white p-6 pb-20 pt-8 rounded-b-[40px] shadow-lg relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Shield className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold mb-3 border border-white/30">
                        <CheckCircle className="w-3 h-3" /> {t('schemes.labels.govt_verified')}
                    </div>
                    <h1 className="text-2xl font-bold leading-tight mb-2">{scheme.name}</h1>
                    <p className={`${theme.subText} opacity-90 text-sm font-medium mb-4`}>{scheme.subtitle}</p>
                    <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/20 text-xs leading-relaxed">
                        "{scheme.tagline}"
                    </div>
                </div>
            </div>

            <div className="px-4 -mt-12">

                {/* Overview Card */}
                <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100 mb-4">
                    <h3 className={`font-bold text-gray-900 mb-2 flex items-center gap-2`}>
                        <FileText className={`w-5 h-5 ${theme.sectionTitle}`} /> {t('schemes.labels.overview')}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        {scheme.overview}
                    </p>
                </div>

                {/* Benefits */}
                <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100 mb-4">
                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <IndianRupee className={`w-5 h-5 ${theme.sectionTitle}`} /> {t('schemes.labels.benefits')}
                    </h3>
                    <ul className="space-y-3">
                        {scheme.benefits.map((benefit, i) => (
                            <li key={i} className="flex items-start gap-3">
                                <div className={`w-1.5 h-1.5 rounded-full ${theme.bullet} mt-2 flex-shrink-0`} />
                                <span className="text-sm text-gray-700">{benefit}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Eligibility & Documents (Grid) */}
                <div className="grid grid-cols-1 gap-4 mb-4">
                    {/* Eligibility */}
                    <div className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100">
                        <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2 text-sm">
                            <Users className="w-4 h-4" /> {t('schemes.labels.eligibility')}
                        </h3>
                        <ul className="space-y-2">
                            {scheme.eligibility.map((item, i) => (
                                <li key={i} className="text-xs text-blue-800 flex items-start gap-2">
                                    <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Docs */}
                    <div className="bg-amber-50/50 rounded-2xl p-5 border border-amber-100">
                        <h3 className="font-bold text-amber-900 mb-3 flex items-center gap-2 text-sm">
                            <FileText className="w-4 h-4" /> {t('schemes.labels.documents')}
                        </h3>
                        <ul className="space-y-2">
                            {scheme.documents.map((doc, i) => (
                                <li key={i} className="text-xs text-amber-800 flex items-start gap-2">
                                    <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5" />
                                    {doc}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Process Steps */}
                <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100 mb-6">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Clock className={`w-5 h-5 ${theme.sectionTitle}`} /> {t('schemes.labels.process')}
                    </h3>
                    <div className="space-y-0 relative">
                        {/* Vertical Line */}
                        <div className="absolute left-[11px] top-2 bottom-4 w-0.5 bg-gray-100" />

                        {scheme.process.map((step, i) => (
                            <div key={i} className="relative pl-8 pb-5 last:pb-0">
                                <div className={`absolute left-0 top-0.5 w-6 h-6 rounded-full bg-white border-2 ${theme.badgeBorder} text-xs font-bold flex items-center justify-center ${theme.sectionTitle} z-10`}>
                                    {i + 1}
                                </div>
                                <p className="text-sm text-gray-700 font-medium">{step}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="space-y-3">
                    {/* Official Website Button */}
                    <a
                        href={scheme.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-white border-2 border-gray-200 text-gray-700 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 hover:border-gray-300 transition-all"
                    >
                        {t('schemes.labels.visit_site')} <ExternalLink className="w-4 h-4" />
                    </a>

                    {/* AI Chat Button */}
                    <button
                        onClick={() => navigate('/chat')}
                        className={`w-full ${theme.button} text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all`}
                    >
                        {t('schemes.labels.help_apply')} / {t('nav.assistant')} <ArrowRight className="w-5 h-5" />
                    </button>
                </div>

            </div>
        </div>
    );
}

