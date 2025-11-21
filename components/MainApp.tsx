
import React, { useState, useCallback, useEffect } from 'react';
import { User, Usage, USAGE_LIMITS, Plan, ChatMessage } from '../types';
import { analyzeImageAndPrompt, continueConversation } from '../services/geminiService';
import ImageUploader from './ImageUploader';
import ResultsDisplay from './ResultsDisplay';
import UsageTracker from './UsageTracker';
import ChatTutor from './ChatTutor';

const getTodayString = () => new Date().toISOString().split('T')[0]; // YYYY-MM-DD
const getCurrentMonthString = () => new Date().toISOString().substring(0, 7); // YYYY-MM

interface ImageData {
    base64: string;
    mimeType: string;
    name: string;
}

const MainApp: React.FC<{ user: User }> = ({ user }) => {
    const [imageData, setImageData] = useState<ImageData | null>(null);
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState('');
    const [error, setError] = useState('');
    
    const USAGE_STORAGE_KEY = `faheem_usage_${user.email}`;

    const [usage, setUsage] = useState<Usage>({
        questionsToday: 0,
        lastQuestionDate: getTodayString(),
        imagesThisMonth: 0,
        lastImageMonth: getCurrentMonthString(),
        analysesCount: 0,
        chatMessagesCount: 0,
        linkedExpirationDate: null,
    });
    
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [chatError, setChatError] = useState('');
    const [chatMessageCount, setChatMessageCount] = useState(0); // For per-session tracking (Free plan)

    useEffect(() => {
        const storedUsageJson = localStorage.getItem(USAGE_STORAGE_KEY);
        let loadedUsage: Usage = { ...usage };

        if (storedUsageJson) {
            try {
                loadedUsage = { ...usage, ...JSON.parse(storedUsageJson) };
            } catch (e) { console.error("Could not parse usage data"); }
        }

        const today = getTodayString();
        const thisMonth = getCurrentMonthString();
        const currentSubExpiry = user.expirationDate ? new Date(user.expirationDate).toISOString() : null;
        let needsUpdate = false;

        // Reset daily/monthly counters for FREE plan
        if (loadedUsage.lastQuestionDate !== today) {
            loadedUsage.questionsToday = 0;
            loadedUsage.lastQuestionDate = today;
            needsUpdate = true;
        }
        if (loadedUsage.lastImageMonth !== thisMonth) {
            loadedUsage.imagesThisMonth = 0;
            loadedUsage.lastImageMonth = thisMonth;
            needsUpdate = true;
        }

        // Reset subscription-based counters if subscription has changed
        if (user.plan === Plan.STANDARD && loadedUsage.linkedExpirationDate !== currentSubExpiry) {
            loadedUsage.analysesCount = 0;
            loadedUsage.chatMessagesCount = 0;
            loadedUsage.linkedExpirationDate = currentSubExpiry;
            needsUpdate = true;
        }
        
        setUsage(loadedUsage);
        if (needsUpdate) {
            localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(loadedUsage));
        }
    }, [user.email, user.plan, user.expirationDate, USAGE_STORAGE_KEY]);


    const handleAnalysis = useCallback(async () => {
        if (!imageData) {
            setError("الرجاء رفع صورة أولاً.");
            return;
        }
        if (prompt.trim().length < 5) {
            setError("الرجاء كتابة سؤال واضح ومفصل (5 أحرف على الأقل).");
            return;
        }
        
        if (user.plan === Plan.FREE) {
            if (usage.questionsToday >= USAGE_LIMITS[Plan.FREE].questions) {
                setError("لقد وصلت إلى الحد الأقصى للأسئلة اليومية للخطة المجانية.");
                return;
            }
            if (usage.imagesThisMonth >= USAGE_LIMITS[Plan.FREE].images && !sessionStorage.getItem(imageData.name)) {
                 setError("لقد وصلت إلى الحد الأقصى لتحليل الصور الجديدة هذا الشهر للخطة المجانية.");
                return;
            }
        }
        // No analysis limit for STANDARD plan anymore

        setIsLoading(true);
        setError('');
        setResult('');
        setChatHistory([]);

        try {
            const apiResult = await analyzeImageAndPrompt(prompt, imageData.base64, imageData.mimeType, user.plan);
            setResult(apiResult);
            
            // Initialize chat for all plans that have it
            setChatHistory([{ role: 'model', content: `**الشرح الأساسي:**\n${apiResult}` }]);
            setChatMessageCount(0); // Reset per-session chat counter
            setChatError('');

            // Update usage stats
            setUsage(prev => {
                const isNewImage = user.plan === Plan.FREE && !sessionStorage.getItem(imageData.name);
                if (isNewImage) sessionStorage.setItem(imageData.name, 'processed');

                const newUsage = { ...prev };
                if (user.plan === Plan.FREE) {
                    newUsage.questionsToday += 1;
                    if (isNewImage) newUsage.imagesThisMonth += 1;
                } else if (user.plan === Plan.STANDARD) {
                    newUsage.analysesCount += 1; // Track usage even if unlimited
                }
                localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(newUsage));
                return newUsage;
            });
            
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "حدث خطأ غير متوقع.";
            setError(`فشل التحليل: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }

    }, [imageData, prompt, usage, user.plan, user.email, USAGE_STORAGE_KEY]);

    const handleSendChatMessage = useCallback(async (message: string) => {
        // Check limits before sending
        if (user.plan === Plan.FREE) {
            const limit = USAGE_LIMITS[Plan.FREE].chatMessages;
            if (chatMessageCount >= limit) {
                setChatError(`لقد وصلت للحد الأقصى للرسائل لهذه المحادثة (${limit} رسائل).`);
                return;
            }
        } else if (user.plan === Plan.STANDARD) {
            const duration = user.subscriptionDurationDays || 30;
            const isYearly = duration > 31;
            const limits = USAGE_LIMITS[Plan.STANDARD];
            const chatLimit = isYearly ? limits.chatMessagesYearly : limits.chatMessagesMonthly;
            if (usage.chatMessagesCount >= chatLimit) {
                setChatError(`لقد وصلت للحد الأقصى لرسائل الشات في باقتك الحالية.`);
                return;
            }
        }

        setIsChatLoading(true);
        setChatError('');

        const updatedHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: message }];
        setChatHistory(updatedHistory);

        try {
            const aiResponse = await continueConversation(updatedHistory, user.plan);
            setChatHistory(prev => [...prev, { role: 'model', content: aiResponse }]);

            // Update usage counters after successful response
            if (user.plan === Plan.FREE) {
                setChatMessageCount(prev => prev + 1);
            } else if (user.plan === Plan.STANDARD) {
                setUsage(prev => {
                    const newUsage = { ...prev, chatMessagesCount: prev.chatMessagesCount + 1 };
                    localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(newUsage));
                    return newUsage;
                });
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "حدث خطأ غير متوقع.";
            setChatError(`فشل إرسال الرسالة: ${errorMessage}`);
            setChatHistory(chatHistory); // Revert history on error
        } finally {
            setIsChatLoading(false);
        }
    }, [chatHistory, user.plan, user.subscriptionDurationDays, usage, chatMessageCount, USAGE_STORAGE_KEY]);


    return (
        <div>
            {(user.plan === Plan.FREE || user.plan === Plan.STANDARD) && <UsageTracker user={user} usage={usage} />}
            <section className="bg-white p-6 md:p-8 rounded-2xl shadow-xl mb-8 transition-all duration-300">
                <h2 className="text-2xl font-bold text-gray-700 mb-6 border-b pb-2">1. رفع الملف والسؤال</h2>
                <ImageUploader onFileSelect={setImageData} />

                <div className="my-6">
                    <label htmlFor="promptInput" className="block text-lg font-medium text-gray-700 mb-2">2. اطرح سؤالك:</label>
                    <textarea 
                        id="promptInput" 
                        rows={3} 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors" 
                        placeholder="مثال: اشرح لي هذه المعادلة خطوة بخطوة، أو: ما هي قيمة المتغير 'س' في هذا الرسم البياني؟"
                    />
                </div>

                <button 
                    onClick={handleAnalysis} 
                    disabled={isLoading || !imageData || !prompt} 
                    className="w-full flex items-center justify-center bg-green-600 text-white p-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all duration-300 shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-105"
                >
                    {isLoading ? <span className="spinner"></span> : <span>تحليل وشرح فَهِيم</span>}
                </button>
            </section>
            
            <section className="bg-white p-6 md:p-8 rounded-2xl shadow-xl">
                 <h2 className="text-2xl font-bold text-gray-700 mb-6 border-b pb-2">3. الإجابة والشرح المفصل</h2>
                 {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-md" role="alert"><p className="font-bold">خطأ</p><p>{error}</p></div>}
                 <ResultsDisplay result={result} isLoading={isLoading} />
            </section>
            
            {result && (user.plan === Plan.FREE || user.plan === Plan.STANDARD || user.plan === Plan.PRO) && (
                <section className="bg-white p-6 md:p-8 rounded-2xl shadow-xl mt-8">
                     <h2 className="text-2xl font-bold text-gray-700 mb-6 border-b pb-2">💬 مدرس خصوصي</h2>
                     <ChatTutor
                        history={chatHistory}
                        onSendMessage={handleSendChatMessage}
                        isLoading={isChatLoading}
                        error={chatError}
                        plan={user.plan}
                        messagesSent={user.plan === Plan.FREE ? chatMessageCount : usage.chatMessagesCount}
                        user={user}
                     />
                </section>
            )}

        </div>
    );
};

export default MainApp;
