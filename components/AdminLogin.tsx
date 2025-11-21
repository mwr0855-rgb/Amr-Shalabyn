
import React, { useState } from 'react';

interface AdminLoginProps {
    onAdminLogin: (username: string, password: string) => void;
    onBackToUserLogin: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onAdminLogin, onBackToUserLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdminLogin(username, password);
    };

    return (
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center flex flex-col items-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">دخول لوحة التحكم</h2>
            <p className="text-gray-600 mb-8 max-w-md">هذه المنطقة مخصصة للمشرفين فقط.</p>
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <div className="mb-4">
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="اسم المستخدم"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                        aria-label="اسم المستخدم"
                    />
                </div>
                <div className="mb-6">
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="كلمة المرور"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                        aria-label="كلمة المرور"
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-sky-500 text-white p-3 rounded-lg font-bold hover:bg-sky-600 transition-colors duration-300 shadow-md disabled:bg-gray-400"
                    disabled={!username.trim() || !password.trim()}
                >
                    تسجيل الدخول
                </button>
            </form>
            <button
                onClick={onBackToUserLogin}
                className="mt-6 text-sm text-gray-500 hover:text-sky-600 hover:underline"
            >
                العودة لتسجيل دخول المستخدم
            </button>
        </div>
    );
};

export default AdminLogin;