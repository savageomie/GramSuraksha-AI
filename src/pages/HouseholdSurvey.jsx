import React, { useState, useEffect } from 'react';
import { Users, DollarSign, Briefcase, MapPin, Heart, TrendingDown, Baby, Wheat, Hospital, AlertTriangle, ChevronRight, Loader2, CheckCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslate } from '../hooks/useTranslate';
import { useAuth } from '../contexts/AuthContext';

export default function HouseholdSurvey() {
    const navigate = useNavigate();
    const { t, language } = useTranslate();
    const { authFetch } = useAuth();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        family_size: "1-2",
        monthly_income: "",
        occupation: "",
        land_size: "Small", // Default if applicable
        health_issues: "No",
        loan_burden: "None",
        dependents: 0,
        livestock: "No",
        hospital_visits: "",
        risk_concerns: []
    });

    const [prefilledFields, setPrefilledFields] = useState({});
    const [skippedQuestions, setSkippedQuestions] = useState([]);

    useEffect(() => {
        const fetchPrefill = async () => {
            try {
                const res = await authFetch('/survey/prefill');
                if (res.ok) {
                    const data = await res.json();

                    // Update form data with prefilled values
                    if (Object.keys(data.prefilled_fields).length > 0) {
                        setFormData(prev => ({
                            ...prev,
                            ...data.prefilled_fields
                        }));
                    }

                    setPrefilledFields(data.prefilled_fields);
                    setSkippedQuestions(data.skipped_questions || []);
                }
            } catch (err) {
                console.error("Failed to fetch prefill data", err);
            }
        };
        fetchPrefill();
    }, []);

    const isSkipped = (questionId) => skippedQuestions.some(q => q.question_id === questionId);

    const AutoFillBadge = () => (
        <span className="ml-2 inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
            <Zap className="w-3 h-3 fill-emerald-500 text-emerald-500" />
            AUTO-FILLED
        </span>
    );

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCheckboxChange = (concern) => {
        setFormData(prev => {
            const current = prev.risk_concerns;
            const updated = current.includes(concern)
                ? current.filter(c => c !== concern)
                : [...current, concern];
            return { ...prev, risk_concerns: updated };
        });
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const response = await fetch('/survey/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    language: language // Now defined correctly
                })
            });

            if (!response.ok) throw new Error('Failed to get recommendations');

            const data = await response.json();
            navigate('/recommendations', { state: { data } });
        } catch (error) {
            console.error(error);
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-green-50 to-white px-4 py-8">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-emerald-100/50">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 shadow-lg mb-4">
                            <Users className="w-9 h-9 text-white" strokeWidth={2.5} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                            {t("survey.title")}
                        </h1>
                        <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
                            {t("survey.subtitle")}
                        </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-600 mb-2">
                            <span>Question 1 of 10</span>
                            <span>10%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full w-[10%] bg-gradient-to-r from-emerald-500 to-green-600 rounded-full transition-all duration-300"></div>
                        </div>
                    </div>

                    {/* Questions */}
                    <div className="space-y-6">

                        {/* Question 1: Family Size (No translation needed for numbers) */}
                        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 border border-emerald-100">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <Users className="w-5 h-5 text-emerald-600" />
                                {t("survey.q1")}
                            </label>
                            <div className="flex gap-3">
                                {['1-2', '3-4', '5+'].map(opt => (
                                    <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white rounded-lg border-2 cursor-pointer transition-all ${formData.family_size === opt ? 'border-emerald-500 bg-emerald-50' : 'border-emerald-200 hover:border-emerald-500'}`}>
                                        <input
                                            type="radio"
                                            name="family-size"
                                            className="w-4 h-4 text-emerald-600"
                                            checked={formData.family_size === opt}
                                            onChange={() => handleInputChange('family_size', opt)}
                                        />
                                        <span className="text-sm font-semibold text-gray-700">{opt}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Question 2: Monthly Income */}
                        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <DollarSign className="w-5 h-5 text-emerald-600" />
                                {t("survey.q2")}
                            </label>
                            <select
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-700 focus:border-emerald-500 focus:outline-none transition-all"
                                value={formData.monthly_income}
                                onChange={(e) => handleInputChange('monthly_income', e.target.value)}
                            >
                                <option value="">{t('survey.options.select_income')}</option>
                                <option value="Below ₹10,000">{t('survey.options.below_10k')}</option>
                                <option value="₹10,000 - ₹20,000">{t('survey.options.10k_20k')}</option>
                                <option value="₹20,000 - ₹50,000">{t('survey.options.20k_50k')}</option>
                                <option value="Above ₹50,000">{t('survey.options.above_50k')}</option>
                            </select>
                        </div>

                        {/* Question 3: Occupation */}
                        <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-5 border border-teal-100">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <Briefcase className="w-5 h-5 text-teal-600" />
                                {t("survey.q3")}
                                {prefilledFields.occupation && <AutoFillBadge />}
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {['Farmer', 'Labor', 'Shopkeeper', 'Other'].map(opt => (
                                    <label key={opt} className={`flex items-center gap-2 px-4 py-3 bg-white rounded-lg border-2 cursor-pointer transition-all ${formData.occupation === opt ? 'border-teal-500 bg-teal-50' : 'border-teal-200 hover:border-teal-500'}`}>
                                        <input
                                            type="radio"
                                            name="occupation"
                                            className="w-4 h-4 text-teal-600"
                                            checked={formData.occupation === opt}
                                            onChange={() => handleInputChange('occupation', opt)}
                                        />
                                        <span className="text-sm font-semibold text-gray-700">
                                            {t(`survey.options.${opt.toLowerCase()}`)}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Question 4: Land Size */}
                        {!isSkipped('land_size') && (
                            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                    <MapPin className="w-5 h-5 text-emerald-600" />
                                    {t("survey.q4")}
                                </label>
                                <div className="flex gap-3">
                                    {['Small', 'Medium', 'Large'].map(opt => (
                                        <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 rounded-lg border-2 cursor-pointer transition-all ${formData.land_size === opt ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-500'}`}>
                                            <input
                                                type="radio"
                                                name="land-size"
                                                className="w-4 h-4 text-emerald-600"
                                                checked={formData.land_size === opt}
                                                onChange={() => handleInputChange('land_size', opt)}
                                            />
                                            <span className="text-sm font-semibold text-gray-700">
                                                {t(`survey.options.${opt.toLowerCase()}`)}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Question 5: Health Issues */}
                        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-5 border border-red-100">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <Heart className="w-5 h-5 text-red-600" />
                                {t("survey.q5")}
                            </label>
                            <div className="flex gap-3">
                                {['Yes', 'No'].map(opt => (
                                    <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white rounded-lg border-2 cursor-pointer transition-all ${formData.health_issues === opt ? 'border-red-500 bg-red-50' : 'border-red-200 hover:border-red-500'}`}>
                                        <input
                                            type="radio"
                                            name="health-issues"
                                            className="w-4 h-4 text-red-600"
                                            checked={formData.health_issues === opt}
                                            onChange={() => handleInputChange('health_issues', opt)}
                                        />
                                        <span className="text-sm font-semibold text-gray-700">
                                            {t(`survey.options.${opt.toLowerCase()}`)}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Question 6: Loan Burden */}
                        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <TrendingDown className="w-5 h-5 text-amber-600" />
                                {t("survey.q6")}
                            </label>
                            <div className="flex gap-3">
                                {['None', 'Low', 'High'].map(opt => (
                                    <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 rounded-lg border-2 cursor-pointer transition-all ${formData.loan_burden === opt ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-500'}`}>
                                        <input
                                            type="radio"
                                            name="loan"
                                            className="w-4 h-4 text-emerald-600"
                                            checked={formData.loan_burden === opt}
                                            onChange={() => handleInputChange('loan_burden', opt)}
                                        />
                                        <span className="text-sm font-semibold text-gray-700">
                                            {t(`survey.options.${opt.toLowerCase()}`)}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Question 7: Dependents */}
                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-100">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <Baby className="w-5 h-5 text-blue-600" />
                                {t("survey.q7")}
                            </label>
                            <input
                                type="number"
                                placeholder="Enter number"
                                className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-700 focus:border-blue-500 focus:outline-none transition-all"
                                min="0"
                                value={formData.dependents}
                                onChange={(e) => handleInputChange('dependents', parseInt(e.target.value) || 0)}
                            />
                        </div>

                        {/* Question 8: Livestock */}
                        {!isSkipped('livestock') && (
                            <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                                <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                    <Wheat className="w-5 h-5 text-amber-600" />
                                    {t("survey.q8")}
                                </label>
                                <div className="flex gap-3">
                                    {['Yes', 'No'].map(opt => (
                                        <label key={opt} className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 rounded-lg border-2 cursor-pointer transition-all ${formData.livestock === opt ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-500'}`}>
                                            <input
                                                type="radio"
                                                name="livestock"
                                                className="w-4 h-4 text-emerald-600"
                                                checked={formData.livestock === opt}
                                                onChange={() => handleInputChange('livestock', opt)}
                                            />
                                            <span className="text-sm font-semibold text-gray-700">
                                                {t(`survey.options.${opt.toLowerCase()}`)}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Question 9: Hospital Visits */}
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <Hospital className="w-5 h-5 text-purple-600" />
                                {t("survey.q9")}
                            </label>
                            <select
                                className="w-full px-4 py-3 bg-white border-2 border-purple-200 rounded-lg text-sm font-medium text-gray-700 focus:border-purple-500 focus:outline-none transition-all"
                                value={formData.hospital_visits}
                                onChange={(e) => handleInputChange('hospital_visits', e.target.value)}
                            >
                                <option value="">{t('survey.options.select_frequency')}</option>
                                <option value="Rarely (once a year or less)">{t('survey.options.rarely')}</option>
                                <option value="Occasionally (2-4 times a year)">{t('survey.options.occasionally')}</option>
                                <option value="Frequently (5+ times a year)">{t('survey.options.frequently')}</option>
                            </select>
                        </div>

                        {/* Question 10: Risk Concerns */}
                        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
                                <AlertTriangle className="w-5 h-5 text-orange-600" />
                                {t("survey.q10")}
                            </label>
                            <div className="space-y-2">
                                {['Health Issues', 'Crop Failure', 'Weather Disasters', 'Livestock Loss'].map(concern => {
                                    const keyMap = {
                                        'Health Issues': 'risk_health',
                                        'Crop Failure': 'risk_crop',
                                        'Weather Disasters': 'risk_weather',
                                        'Livestock Loss': 'risk_livestock'
                                    };
                                    return (
                                        <label key={concern} className={`flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg border cursor-pointer transition-all ${formData.risk_concerns.includes(concern) ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:bg-emerald-50 hover:border-emerald-300'}`}>
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-emerald-600 rounded"
                                                checked={formData.risk_concerns.includes(concern)}
                                                onChange={() => handleCheckboxChange(concern)}
                                            />
                                            <span className="text-sm font-semibold text-gray-700">
                                                {t(`survey.options.${keyMap[concern]}`)}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="mt-8 w-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-600 hover:via-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                {t("survey.button_analyze")}
                            </>
                        ) : (
                            <>
                                {t("survey.button_continue")}
                                <ChevronRight className="w-5 h-5" />
                            </>
                        )}
                    </button>

                    {/* Footer */}
                    <p className="text-center text-xs text-gray-400 mt-4">
                        {t("survey.footer")}
                    </p>

                </div>
            </div>
        </div>
    );
}
