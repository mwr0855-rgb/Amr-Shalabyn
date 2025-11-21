
import React from 'react';
import { Usage, Plan, USAGE_LIMITS, User } from '../types';

interface UsageTrackerProps {
    usage: Usage;
    user: User;
}

const UsageTracker: React.FC<UsageTrackerProps> = ({ usage, user }) => {
    const { plan } = user;

    if (plan === Plan.FREE) {
        const limits = USAGE_LIMITS[Plan.FREE];
        const questionsLeft = limits.questions - usage.questionsToday;
        const imagesLeft = limits.images - usage.imagesThisMonth;

        return (
            <div className="bg-sky-100 border-l-4 border-sky-500 text-sky-800 p-4 mb-6 rounded-md">
                <p className="font-bold text-lg mb-2">متابعة استخدام الخطة المجانية</p>
                <div className="flex flex-col sm:flex-row sm:gap-6">
                    <p>الأسئلة المتبقية اليوم: <span className="font-bold text-xl">{questionsLeft > 0 ? questionsLeft : 0}</span> / {limits.questions}</p>
                    <p>الصور الجديدة المتبقية هذا الشهر: <span className="font-bold text-xl">{imagesLeft > 0 ? imagesLeft : 0}</span> / {limits.images}</p>
                </div>
            </div>
        );
    }
    
    if (plan === Plan.STANDARD) {
        const duration = user.subscriptionDurationDays || 30;
        const isYearly = duration > 31;
        const limits = USAGE_LIMITS[Plan.STANDARD];
        
        const chatLimit = isYearly ? limits.chatMessagesYearly : limits.chatMessagesMonthly;
        const chatPeriod = isYearly ? 'في باقتك السنوية' : 'هذا الشهر';
        const chatLeft = chatLimit - usage.chatMessagesCount;

        return (
            <div className="bg-indigo-100 border-l-4 border-indigo-500 text-indigo-800 p-4 mb-6 rounded-md">
                <p className="font-bold text-lg mb-2">متابعة استخدام الخطة القياسية</p>
                <div className="flex flex-col sm:flex-row sm:gap-6">
                    <p>التحليلات: <span className="font-bold text-xl">غير محدود</span></p>
                    <p>رسائل الشات المتبقية {chatPeriod}: <span className="font-bold text-xl">{chatLeft > 0 ? chatLeft : 0}</span> / {chatLimit}</p>
                </div>
            </div>
        );
    }

    return null;
};

export default UsageTracker;