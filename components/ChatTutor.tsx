
import React, { useState, useRef, useEffect } from 'react';
import { Plan, ChatMessage, USAGE_LIMITS, User } from '../types';

const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const lines = text.split('\n');

    const elements = lines.map((line, index) => {
        line = line.trim();
        if (line.startsWith('### ')) {
            return <h3 key={index} className="text-lg font-bold mt-2 mb-1">{line.substring(4)}</h3>;
        }
        if (line.startsWith('## ')) {
            return <h2 key={index} className="text-xl font-bold mt-3 mb-2">{line.substring(3)}</h2>;
        }
        if (line.startsWith('* ') || line.startsWith('- ')) {
             return <li key={index} className="ml-5 mb-1 list-disc">{line.substring(2)}</li>;
        }
        if (line.includes('**')) {
           return (
             <p key={index} className="my-1" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-gray-900">$1</strong>') }} />
           );
        }
        return <p key={index} className="my-1">{line}</p>;
    });

    return <>{elements}</>;
};


interface ChatTutorProps {
    history: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    error: string;
    plan: Plan;
    messagesSent: number;
    user: User;
}

const ChatTutor: React.FC<ChatTutorProps> = ({ history, onSendMessage, isLoading, error, plan, messagesSent, user }) => {
    const [newMessage, setNewMessage] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [history]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() && !isLoading) {
            onSendMessage(newMessage.trim());
            setNewMessage('');
        }
    };
    
    let limit = Infinity;
    let remainingMessages = Infinity;
    let isLimitReached = false;
    let limitText = '';

    if (plan === Plan.FREE) {
        limit = USAGE_LIMITS[Plan.FREE].chatMessages;
        remainingMessages = limit - messagesSent;
        isLimitReached = remainingMessages <= 0;
        if(limit > 0) limitText = `الرسائل المتبقية في هذه الجلسة: `;
    } else if (plan === Plan.STANDARD) {
        const duration = user.subscriptionDurationDays || 30;
        const isYearly = duration > 31;
        limit = isYearly ? USAGE_LIMITS[Plan.STANDARD].chatMessagesYearly : USAGE_LIMITS[Plan.STANDARD].chatMessagesMonthly;
        remainingMessages = limit - messagesSent;
        isLimitReached = remainingMessages <= 0;
        if(limit > 0) limitText = isYearly ? `الرسائل المتبقية في باقتك السنوية: ` : `الرسائل المتبقية هذا الشهر: `;
    }


    return (
        <div>
            <p className="text-sm text-gray-500 mb-4">
                لم تفهم جزءاً من الشرح؟ اسألني عنه وسأوضح لك أكثر، كأنني مدرسك الخاص.
            </p>

            <div 
                ref={chatContainerRef}
                className="h-80 overflow-y-auto bg-gray-50 p-4 rounded-lg border border-gray-200 mb-4 space-y-4"
            >
                {history.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-prose p-3 rounded-xl ${msg.role === 'user' ? 'bg-sky-500 text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none border'}`}>
                            <MarkdownRenderer text={msg.content} />
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex justify-start">
                         <div className="max-w-prose p-3 rounded-xl bg-white text-gray-800 rounded-bl-none border">
                            <div className="flex items-center gap-2">
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            {error && <p className="text-red-500 text-sm mb-2 text-center">{error}</p>}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={isLimitReached ? "لقد وصلت للحد الأقصى للرسائل" : "اكتب سؤالك هنا..."}
                    className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 transition-colors"
                    disabled={isLoading || isLimitReached}
                />
                <button
                    type="submit"
                    className="bg-green-600 text-white p-3 rounded-lg font-bold hover:bg-green-700 transition-colors disabled:bg-gray-400"
                    disabled={isLoading || !newMessage.trim() || isLimitReached}
                >
                    إرسال
                </button>
            </form>

            {limit !== Infinity && limit > 0 && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                    {limitText} <span className="font-bold">{Math.max(0, remainingMessages)}</span>
                </p>
            )}
        </div>
    );
};

export default ChatTutor;