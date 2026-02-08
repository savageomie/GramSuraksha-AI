import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, CreditCard, ShieldCheck, CheckCircle, AlertCircle, Loader2, ChevronRight } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';
import { useAuth } from '../contexts/AuthContext';
import { useTransliteration } from '../hooks/useTransliteration';

export default function KYC() {
    const navigate = useNavigate();
    const { t } = useTranslate();
    const { authFetch } = useAuth();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // 'basic', 'strong', or null
    const { language } = useTranslate();
    const { transliterate } = useTransliteration(language);

    // Form State matching Backend Schema
    const [formData, setFormData] = useState({
        full_name: '',
        aadhaar_last4: '',
        phone: '',
        age: '',
        occupation: '',
        address: {
            village: '',
            district: '',
            state: '',
            pincode: ''
        },
        bank: {
            account_last4: '',
            ifsc: ''
        },
        consent: false
    });

    // Load existing profile on mount
    useEffect(() => {
        fetchProfileStatus();
    }, []);

    const fetchProfileStatus = async () => {
        try {
            const res = await authFetch('/kyc/status');
            const data = await res.json();
            if (data.completed && data.data) {
                setFormData(data.data);
                setStatus(data.profile_strength);
            }
        } catch (err) {
            console.error("Failed to fetch KYC status", err);
        }
    };

    const handleChange = (section, field, value) => {
        if (section) {
            setFormData(prev => ({
                ...prev,
                [section]: {
                    ...prev[section],
                    [field]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await authFetch('/kyc/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const data = await res.json();
                setStatus(data.profile_strength);
                // navigate(-1); // Or show success
            } else {
                alert("Validation Failed. Please check inputs.");
            }
        } catch (err) {
            console.error(err);
            alert("Error saving profile");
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
                            <ShieldCheck className="w-9 h-9 text-white" strokeWidth={2.5} />
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                            {t('kyc.title')}
                        </h1>
                        <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
                            {t('kyc.subtitle')}
                        </p>

                        {status && (
                            <div className="mt-4 flex items-center justify-center gap-2">
                                <span className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${status === 'strong' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                    {status === 'strong' ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                    {t('kyc.status_label')}: {t(`kyc.status.${status}`)}
                                </span>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Personal Details */}
                        <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                                <User className="w-5 h-5 text-emerald-600" /> {t('kyc.personal_details')}
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">{t('kyc.full_name')}</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:border-emerald-500 focus:outline-none transition-all"
                                        value={formData.full_name}
                                        onBlur={async (e) => {
                                            const val = await transliterate(e.target.value);
                                            handleChange(null, 'full_name', val);
                                        }}
                                        onChange={(e) => handleChange(null, 'full_name', e.target.value)}
                                        placeholder={t('kyc.full_name_placeholder')}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">{t('kyc.age')}</label>
                                        <input
                                            type="number"
                                            required
                                            className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:border-emerald-500 focus:outline-none transition-all"
                                            value={formData.age}
                                            onChange={(e) => handleChange(null, 'age', e.target.value)}
                                            placeholder="-- "
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">{t('kyc.gender')}</label>
                                        <select className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:border-emerald-500 focus:outline-none transition-all">
                                            <option>{t('kyc.gender_options.male')}</option>
                                            <option>{t('kyc.gender_options.female')}</option>
                                            <option>{t('kyc.gender_options.other')}</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">{t('kyc.phone')}</label>
                                    <input
                                        type="tel"
                                        required
                                        pattern="[6-9][0-9]{9}"
                                        maxLength="10"
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:border-emerald-500 focus:outline-none transition-all"
                                        value={formData.phone}
                                        onChange={(e) => handleChange(null, 'phone', e.target.value)}
                                        placeholder="9876543210"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">{t('kyc.occupation')}</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-900 focus:border-emerald-500 focus:outline-none transition-all"
                                        value={formData.occupation}
                                        onBlur={async (e) => {
                                            const val = await transliterate(e.target.value);
                                            handleChange(null, 'occupation', val);
                                        }}
                                        onChange={(e) => handleChange(null, 'occupation', e.target.value)}
                                        placeholder={t('kyc.occupation_placeholder')}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Identity & Address */}
                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-100">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 border-b border-blue-200 pb-2">
                                <MapPin className="w-5 h-5 text-blue-600" /> {t('kyc.identity_address')}
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">{t('kyc.aadhaar')}</label>
                                    <input
                                        type="password"
                                        maxLength="4"
                                        placeholder="XXXX"
                                        required
                                        className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 focus:border-blue-500 focus:outline-none transition-all tracking-widest text-center"
                                        value={formData.aadhaar_last4}
                                        onChange={(e) => handleChange(null, 'aadhaar_last4', e.target.value)}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">{t('kyc.pincode')}</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength="6"
                                            className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 focus:border-blue-500 focus:outline-none transition-all"
                                            value={formData.address.pincode}
                                            onChange={(e) => handleChange('address', 'pincode', e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">{t('kyc.state')}</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 focus:border-blue-500 focus:outline-none transition-all"
                                            value={formData.address.state}
                                            onChange={(e) => handleChange('address', 'state', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">{t('kyc.village')}</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 focus:border-blue-500 focus:outline-none transition-all"
                                        value={formData.address.village}
                                        onChange={(e) => handleChange('address', 'village', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">{t('kyc.district')}</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-sm font-medium text-gray-900 focus:border-blue-500 focus:outline-none transition-all"
                                        value={formData.address.district}
                                        onChange={(e) => handleChange('address', 'district', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Bank Details */}
                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 mb-4 border-b border-purple-200 pb-2">
                                <CreditCard className="w-5 h-5 text-purple-600" /> {t('kyc.bank_details')}
                            </h3>
                            <div className="bg-purple-100/50 p-3 rounded-lg flex items-start gap-2 mb-4">
                                <AlertCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                                <p className="text-xs text-purple-700 font-medium">{t('kyc.bank_hint')}</p>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">{t('kyc.account_number')}</label>
                                    <input
                                        type="password"
                                        maxLength="4"
                                        placeholder="XXXX"
                                        required
                                        className="w-full px-4 py-3 bg-white border-2 border-purple-200 rounded-lg text-sm font-medium text-gray-900 focus:border-purple-500 focus:outline-none transition-all tracking-widest text-center"
                                        value={formData.bank.account_last4}
                                        onChange={(e) => handleChange('bank', 'account_last4', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-purple-700 uppercase tracking-wider mb-1">{t('kyc.ifsc')}</label>
                                    <input
                                        type="text"
                                        maxLength="11"
                                        placeholder="SBIN0001234"
                                        required
                                        style={{ textTransform: 'uppercase' }}
                                        className="w-full px-4 py-3 bg-white border-2 border-purple-200 rounded-lg text-sm font-medium text-gray-900 focus:border-purple-500 focus:outline-none transition-all"
                                        value={formData.bank.ifsc}
                                        onChange={(e) => handleChange('bank', 'ifsc', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Consent */}
                        <div className="flex items-start gap-3 px-2 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                            <input
                                type="checkbox"
                                required
                                id="consent"
                                className="mt-1 w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                checked={formData.consent}
                                onChange={(e) => handleChange(null, 'consent', e.target.checked)}
                            />
                            <label htmlFor="consent" className="text-sm text-gray-600 leading-relaxed font-medium">
                                {t('kyc.consent')}
                            </label>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-600 hover:via-green-600 hover:to-emerald-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('kyc.save_btn')}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
