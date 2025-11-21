
import React from 'react';

interface LoginScreenProps {
    onLogin: () => void;
    onSwitchToAdminLogin: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSwitchToAdminLogin }) => {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center flex flex-col items-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">مرحباً بك في فهيم AI</h2>
            <p className="text-gray-600 mb-8 max-w-md">للبدء، يرجى تسجيل الدخول باستخدام حساب جوجل الخاص بك للوصول إلى لوحة التحكم التعليمية الخاصة بك.</p>
            <button
                onClick={onLogin}
                className="flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-300 shadow-sm"
            >
                <svg className="w-6 h-6" viewBox="0 0 48 48">
                    <path fill="#4285F4" d="M24 9.5c3.23 0 6.13 1.11 8.4 3.29l6.39-6.39C34.81 2.86 29.7 1 24 1 14.7 1 6.95 6.6 4.35 14.86l7.32 5.69C13.23 14.54 18.23 9.5 24 9.5z"></path>
                    <path fill="#34A853" d="M46.15 24.5c0-1.56-.14-3.08-.4-4.55H24v8.6h12.44c-.54 2.77-2.09 5.14-4.51 6.78l7.24 5.63c4.23-3.89 6.68-9.61 6.68-16.46z"></path>
                    <path fill="#FBBC05" d="M11.67 20.55C11.22 19.1 11 17.55 11 16c0-1.55.22-3.1.67-4.55l-7.32-5.69C2.26 9.24 1 12.48 1 16c0 3.52 1.26 6.76 3.35 9.25l7.32-5.7z"></path>
                    <path fill="#EA4335" d="M24 47c5.6 0 10.4-1.85 13.88-5.01l-7.24-5.63c-1.87 1.26-4.24 2-6.64 2-5.77 0-10.77-5.04-12.33-11.65l-7.32 5.69C6.95 41.4 14.7 47 24 47z"></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
                <span>تسجيل الدخول باستخدام جوجل</span>
            </button>
            <div className="mt-8 border-t w-full max-w-xs pt-4">
                 <button
                    onClick={onSwitchToAdminLogin}
                    className="text-sm text-gray-500 hover:text-sky-600 hover:underline"
                >
                    دخول الأدمن
                </button>
            </div>
        </div>
    );
};

export default LoginScreen;