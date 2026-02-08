import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Shield, Heart, Wheat, TrendingUp, Check, Star, ChevronRight, Sparkles, Home } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';

export default function Recommendations() {
    const { state } = useLocation();
    const { t } = useTranslate();
    const navigate = useNavigate();
    // const aiData = state?.data; // Removed to fix duplicate declaration

    // Fallback if accessed directly without data
    // Use passed data OR default generic data
    const aiData = state?.data || {
        summary: t("recommendations.title_generic"), // Reusing generic title or adding a summary key if needed. For now generic title fits or we can make a specific summary key.
        recommended_plans: [
            {
                plan_name: t("schemes.pmjay.name"),
                type: "Health",
                reason: t("recommendations.features.health.reason"),
                priority: 1
            },
            {
                plan_name: t("schemes.pmfby.name"),
                type: "Crop Insurance",
                reason: t("recommendations.features.crop.reason"),
                priority: 2
            },
            {
                plan_name: t("schemes.pmjjby.name"),
                type: "Life",
                reason: t("recommendations.features.life.reason"),
                priority: 3
            }
        ]
    };

    const isGeneric = !state?.data;

    // Helper to map AI data to UI presentation
    const mapPlanToCard = (plan, index) => {
        // Determine visual style based on plan type
        let style = { icon: Shield, color: 'teal', price: '₹180/month' };
        const typeLower = plan.type.toLowerCase();

        // Generate static features based on type to fill out the card
        const staticFeatures = [];

        if (typeLower.includes('health')) {
            style = { icon: Heart, color: 'emerald', price: '₹350/month' };
            staticFeatures.push(t("recommendations.features.health.f1"), t("recommendations.features.health.f2"));
        } else if (typeLower.includes('crop') || typeLower.includes('farm')) {
            style = { icon: Wheat, color: 'green', price: '₹220/season' };
            staticFeatures.push(t("recommendations.features.crop.f1"), t("recommendations.features.crop.f2"));
        } else if (typeLower.includes('life')) {
            style = { icon: Shield, color: 'teal', price: '₹436/year' };
            staticFeatures.push(t("recommendations.features.life.f1"), t("recommendations.features.life.f2"));
        }

        // Generate trust score based on priority (1=Highest)
        const trustScore = 98 - (index * 4);

        const slug = typeLower.includes('health') ? 'pmjay' :
            typeLower.includes('crop') ? 'pmfby' : 'pmjjby';

        return {
            id: slug, // Use slug for navigation
            icon: style.icon,
            name: plan.plan_name,
            subtitle: plan.type, // Use the type from AI as subtitle
            price: style.price,
            trustScore: trustScore,
            color: style.color,
            features: [
                plan.reason, // AI Reason is the first, most important feature
                ...staticFeatures
            ],
            isTopPick: index === 0
        };
    };

    const plans = aiData.recommended_plans.map(mapPlanToCard);

    const getColorClasses = (color) => {
        const colors = {
            emerald: {
                bg: "from-emerald-50 to-green-50",
                border: "border-emerald-200",
                icon: "from-emerald-500 to-green-600",
                badge: "bg-emerald-100 text-emerald-700 border-emerald-300",
                button: "from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700"
            },
            green: {
                bg: "from-green-50 to-emerald-50",
                border: "border-green-200",
                icon: "from-green-500 to-emerald-600",
                badge: "bg-green-100 text-green-700 border-green-300",
                button: "from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            },
            teal: {
                bg: "from-teal-50 to-cyan-50",
                border: "border-teal-200",
                icon: "from-teal-500 to-cyan-600",
                badge: "bg-teal-100 text-teal-700 border-teal-300",
                button: "from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700"
            }
        };
        return colors[color] || colors.teal;
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-green-50 to-white px-4 py-8 pb-32">
            <div className="max-w-2xl mx-auto">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg mb-4">
                        <Sparkles className="w-9 h-9 text-white" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                        {isGeneric ? t("recommendations.title_generic") : t("recommendations.title_custom")}
                    </h1>
                    <p className="text-sm text-gray-500 leading-relaxed">
                        {aiData.summary}
                    </p>
                </div>

                {/* Info Banner */}
                <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl p-4 mb-6 text-white shadow-lg">
                    <div className="flex items-start gap-3">
                        <TrendingUp className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-semibold mb-1">{t("recommendations.smart_match")}</p>
                            <p className="text-xs opacity-90">{t("recommendations.smart_match_desc")}</p>
                        </div>
                    </div>
                </div>

                {/* Plan Cards */}
                <div className="space-y-6">
                    {plans.map((plan) => {
                        const Icon = plan.icon;
                        const colors = getColorClasses(plan.color);

                        return (
                            <div
                                key={plan.id}
                                className="bg-white rounded-2xl shadow-lg border-2 border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden"
                            >
                                {/* Card Header with Gradient */}
                                <div className={`bg-gradient-to-r ${colors.bg} p-5 border-b-2 ${colors.border}`}>
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors.icon} flex items-center justify-center shadow-md flex-shrink-0`}>
                                                <Icon className="w-7 h-7 text-white" strokeWidth={2.5} />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900 mb-1 leading-tight">
                                                    {plan.name}
                                                </h3>
                                                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide opacity-80">
                                                    {plan.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-gray-900">
                                                {plan.price.split('/')[0]}
                                            </div>
                                            <div className="text-xs text-gray-500 font-semibold">
                                                /{plan.price.split('/')[1]}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Trust Score Badge */}
                                    <div className="flex items-center gap-2">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${colors.badge} shadow-sm`}>
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="text-xs font-bold">{plan.trustScore}% Match</span>
                                        </div>
                                        {plan.isTopPick && (
                                            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-300">
                                                <Sparkles className="w-3 h-3" />
                                                <span className="text-xs font-bold">Top Pick</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-5">
                                    <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-emerald-600" />
                                        {t("recommendations.key_benefits")}
                                    </h4>
                                    <ul className="space-y-2.5 mb-5">
                                        {plan.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5">
                                                <Check className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                                                <span className="text-sm text-gray-700 leading-relaxed">
                                                    {feature}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    {/* Action Button */}
                                    <button
                                        onClick={() => navigate(`/scheme/${plan.id}`)}
                                        className={`w-full bg-gradient-to-r ${colors.button} text-white font-semibold py-3 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2`}
                                    >
                                        {t("recommendations.view_details")}
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer CTA */}
                <div className="mt-8 text-center bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                    <p className="text-sm text-gray-600 mb-4">
                        {t("recommendations.need_help")}
                    </p>
                    <button
                        onClick={() => navigate('/chat')}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
                    >
                        <Heart className="w-4 h-4" />
                        {t("recommendations.talk_expert")}
                    </button>
                </div>

            </div>
        </div>
    );
}
