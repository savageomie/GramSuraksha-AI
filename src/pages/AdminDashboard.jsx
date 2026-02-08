import React from 'react';
import { Users, FileText, CheckCircle, Clock, TrendingUp, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslate } from '../hooks/useTranslate';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { t } = useTranslate();

    // Mock Data
    const stats = [
        { label: t('admin.total_farmers'), value: "1,240", change: "+12%", icon: Users, color: "blue" },
        { label: t('admin.claims_pending'), value: "45", change: "+5", icon: Clock, color: "amber" },
        { label: t('admin.claims_approved'), value: "850", change: "+18%", icon: CheckCircle, color: "emerald" },
        { label: t('admin.disbursed'), value: "₹45L", change: "+8%", icon: TrendingUp, color: "purple" },
    ];

    const recentClaims = [
        { id: 101, farmer: "Ramesh P.", crop: "Cotton", type: "Flood", status: "Pending", date: "2 hrs ago" },
        { id: 102, farmer: "Suresh K.", crop: "Soybean", type: "Pest", status: "Approved", date: "5 hrs ago" },
        { id: 103, farmer: "Anita D.", crop: "Wheat", type: "Drought", status: "Review", date: "1 day ago" },
        { id: 104, farmer: "Mahesh G.", crop: "Cotton", type: "Fire", status: "Rejected", date: "2 days ago" },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Approved': return 'bg-emerald-100 text-emerald-700';
            case 'Pending': return 'bg-amber-100 text-amber-700';
            case 'Rejected': return 'bg-red-100 text-red-700';
            case 'Review': return 'bg-blue-100 text-blue-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="p-4 pb-24 min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{t('admin.title')}</h1>
                    <p className="text-xs text-gray-500">{t('admin.subtitle')}</p>
                </div>
                <div className="bg-white p-2 rounded-full shadow-sm border border-gray-200">
                    <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center text-white font-bold text-xs">
                        AD
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                        <div className={`absolute top-0 right-0 p-2 opacity-10 text-${stat.color}-500`}>
                            <stat.icon className="w-12 h-12" />
                        </div>
                        <div className={`w-8 h-8 rounded-lg bg-${stat.color}-50 flex items-center justify-center mb-3 text-${stat.color}-600`}>
                            <stat.icon className="w-5 h-5" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-0.5">{stat.value}</h3>
                        <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                        <div className="mt-2 flex items-center text-[10px] font-bold text-emerald-600">
                            <ArrowUpRight className="w-3 h-3 mr-0.5" /> {stat.change}
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Banner */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-5 shadow-lg text-white mb-6 flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-base mb-1">{t('admin.verify_claims')}</h3>
                    <p className="text-gray-400 text-xs">45 {t('admin.attention_msg')}</p>
                </div>
                <button className="bg-white text-gray-900 px-4 py-2 rounded-lg text-xs font-bold hover:bg-gray-100 transition-colors">
                    {t('admin.review')}
                </button>
            </div>

            {/* Recent Claims List */}
            <div className="space-y-4">
                <div className="flex justify-between items-end">
                    <h2 className="text-lg font-bold text-gray-900">{t('admin.recent_claims')}</h2>
                    <button className="text-xs text-emerald-600 font-bold">{t('admin.view_all')}</button>
                </div>

                <div className="space-y-3">
                    {recentClaims.map((claim) => (
                        <div key={claim.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-gray-900">{claim.farmer}</h4>
                                    <p className="text-xs text-gray-500">{claim.crop} • {claim.type}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${getStatusColor(claim.status)}`}>
                                    {t(`admin.status.${claim.status.toLowerCase()}`)}
                                </span>
                                <p className="text-[10px] text-gray-400 mt-1">{claim.date}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
