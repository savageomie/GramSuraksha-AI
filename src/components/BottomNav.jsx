import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare, ClipboardList, Home, Shield } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';

export default function BottomNav() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslate();

    // Hide bottom nav on initial setup screens if desired, 
    // but let's keep it simple or maybe hide on '/' (Welcome) and '/language'?
    // For now, let's show it only on main app screens to avoid clutter during onboarding.
    const hiddenRoutes = ['/', '/language'];
    if (hiddenRoutes.includes(location.pathname)) {
        return null;
    }

    const navItems = [
        { path: '/dashboard', icon: Home, label: t("nav.home") },
        { path: '/survey', icon: ClipboardList, label: t("nav.survey") },
        { path: '/assist', icon: Shield, label: "Claims" },
        { path: '/chat', icon: MessageSquare, label: t("nav.assistant") },
    ];

    return (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none">
            <div className="bg-white/80 backdrop-blur-md border border-white/20 shadow-xl rounded-full px-6 py-3 pointer-events-auto flex items-center gap-8 transform transition-all hover:scale-[1.02]">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`relative flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-emerald-600 -translate-y-1' : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <div
                                className={`p-2 rounded-full transition-all duration-300 ${isActive ? 'bg-emerald-100 shadow-sm' : 'bg-transparent'
                                    }`}
                            >
                                <item.icon
                                    className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`}
                                    strokeWidth={isActive ? 2.5 : 2}
                                />
                            </div>
                            {isActive && (
                                <span className="absolute -bottom-5 text-[10px] font-bold tracking-wide">
                                    {item.label}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
