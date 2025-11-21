
import React from 'react';
import { User } from '../types';

interface HeaderProps {
    user: User | null;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
    return (
        <header>
            {user && (
                <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-md mb-6">
                    <div>
                        <span className="text-md font-bold text-gray-800">مرحباً، {user.name}</span>
                        <p className="text-sm text-gray-500">
                            أنت على <span className="font-semibold text-sky-600">{user.plan}</span>
                        </p>
                    </div>
                    <button 
                        onClick={onLogout} 
                        className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-200 transition-colors"
                        aria-label="تسجيل الخروج"
                    >
                        تسجيل الخروج
                    </button>
                </div>
            )}
            <div className="text-center">
                 <h1 className="text-5xl font-black text-gray-800 flex items-center justify-center gap-2">
                    <span className="text-sky-500">فَهِيم</span>
                    <span className="text-green-600">AI</span>
                </h1>
                <p className="text-xl text-gray-500 mt-2">منصتك الذكية للتحليل والشرح التعليمي خطوة بخطوة</p>
            </div>
        </header>
    );
};

export default Header;