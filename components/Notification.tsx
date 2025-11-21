
import React, { useEffect, useState } from 'react';

interface NotificationProps {
    message: string;
    type: 'success' | 'error';
    onDismiss: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, type, onDismiss }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true); // Fade in
        const timer = setTimeout(() => {
            handleDismiss();
        }, 2800); // Start fade out before auto-dismiss
        return () => clearTimeout(timer);
    }, [message, type]);

    const handleDismiss = () => {
        setVisible(false);
        setTimeout(onDismiss, 300); // Wait for fade-out animation
    };

    const baseClasses = "fixed top-5 left-1/2 -translate-x-1/2 w-auto max-w-md p-4 rounded-xl shadow-2xl text-white font-bold text-center z-50 transition-all duration-300 ease-in-out";
    const typeClasses = {
        success: "bg-green-500",
        error: "bg-red-500"
    };
    const visibilityClasses = visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-10";

    return (
        <div className={`${baseClasses} ${typeClasses[type]} ${visibilityClasses}`}>
            <div className="flex items-center justify-between gap-4">
                <span>{message}</span>
                <button onClick={handleDismiss} className="text-white opacity-70 hover:opacity-100">&times;</button>
            </div>
        </div>
    );
};

export default Notification;