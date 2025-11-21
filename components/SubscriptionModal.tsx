
import React, { useState } from 'react';

interface SubscriptionModalProps {
    onSubmit: (code: string) => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onSubmit }) => {
    const [code, setCode] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (code.trim()) {
            onSubmit(code.trim());
        }
    };

    return (
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center flex flex-col items-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">تفعيل الاشتراك</h2>
            <p className="text-gray-600 mb-6 max-w-md">تم تسجيل دخولك بنجاح! يرجى إدخال رمز التفعيل الذي حصلت عليه لبدء استخدام منصة فهيم.</p>
            <form onSubmit={handleSubmit} className="w-full max-w-sm">
                <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="أدخل رمز الاشتراك هنا"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-center font-mono tracking-widest focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
                <button
                    type="submit"
                    className="w-full mt-4 bg-sky-500 text-white p-3 rounded-lg font-bold hover:bg-sky-600 transition-colors duration-300 shadow-md disabled:bg-gray-400"
                    disabled={!code.trim()}
                >
                    تفعيل وبدء التعلم
                </button>
            </form>
        </div>
    );
};

export default SubscriptionModal;