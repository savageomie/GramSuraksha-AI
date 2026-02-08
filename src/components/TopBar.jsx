import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useTranslate } from '../hooks/useTranslate';

export default function TopBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslate();

    // Define root paths where Back button should NOT appear
    // Only Dashboard and setup screens are roots. All feature pages should have back button.
    const rootPaths = ['/', '/login', '/language', '/dashboard'];
    const showBackButton = !rootPaths.includes(location.pathname);

    // Optional: Define titles for routes
    const getTitle = () => {
        switch (location.pathname) {
            case '/dashboard': return "Dashboard";
            case '/admin': return "Admin Panel";
            case '/language': return t("topbar.language");
            case '/recommendations': return t("topbar.recommendations");
            case '/voice-intro': return t("topbar.voice");
            case '/chat': return t("topbar.chat");
            case '/survey': return t("topbar.survey");
            default: return '';
        }
    };

    if (!showBackButton && location.pathname === '/') return null; // Clean welcome screen

    return (
        <div className="fixed top-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-white/90 to-transparent pointer-events-none">

            {/* Back Button Area */}
            <div className="w-10 pointer-events-auto">
                {showBackButton && (
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm text-gray-700 hover:bg-white hover:shadow-md transition-all active:scale-95"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}
            </div>

            {/* Screen Title */}
            <div className="flex-1 text-center">
                <h2 className="text-sm font-bold text-gray-800 tracking-wide uppercase opacity-80 backdrop-blur-sm rounded-full inline-block px-3 py-1">
                    {getTitle()}
                </h2>
            </div>

            {/* Spacer for alignment */}
            <div className="w-10"></div>
        </div>
    );
}
