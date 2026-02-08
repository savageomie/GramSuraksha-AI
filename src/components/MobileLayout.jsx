import React from 'react';
import TopBar from './TopBar';

const MobileLayout = ({ children }) => {
    return (
        <div className="bg-gray-200 min-h-screen flex justify-center w-full font-sans antialiased text-gray-900">
            {/* Container that simulates mobile app on desktop */}
            <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative overflow-hidden flex flex-col">

                {/* Top Navigation */}
                <TopBar />

                {/* Main Content */}
                <div className="flex-1 overflow-y-auto pb-6 pt-14 scroll-smooth">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default MobileLayout;
