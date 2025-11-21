
import React, { useState, useCallback, useEffect } from 'react';
import { AuthState, Plan, User } from './types';
import LoginScreen from './components/LoginScreen';
import SubscriptionModal from './components/SubscriptionModal';
import MainApp from './components/MainApp';
import Header from './components/Header';
import PricingTable from './components/PricingTable';
import PaymentInfo from './components/PaymentInfo';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import { activateCode } from './services/codeService';
import Notification from './components/Notification';

const USER_SESSION_KEY = 'faheem_user_session';

interface AppNotification {
    message: string;
    type: 'success' | 'error';
}

const App: React.FC = () => {
    const [authState, setAuthState] = useState<AuthState>(AuthState.UNAUTHENTICATED);
    const [user, setUser] = useState<User | null>(null);
    const [showAdminLogin, setShowAdminLogin] = useState<boolean>(false);
    const [notification, setNotification] = useState<AppNotification | null>(null);

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    };

    useEffect(() => {
        try {
            const sessionData = localStorage.getItem(USER_SESSION_KEY);
            if (sessionData) {
                const savedUser: User = JSON.parse(sessionData);
                
                if (savedUser.plan === Plan.ADMIN) {
                    setUser(savedUser);
                    setAuthState(AuthState.SUBSCRIBED);
                    return;
                }

                if (savedUser.expirationDate) {
                    const expiry = new Date(savedUser.expirationDate);
                    if (expiry > new Date()) {
                        setUser(savedUser);
                        setAuthState(AuthState.SUBSCRIBED);
                    } else {
                        localStorage.removeItem(USER_SESSION_KEY);
                    }
                }
            }
        } catch (error) {
            console.error("Failed to parse user session from localStorage", error);
            localStorage.removeItem(USER_SESSION_KEY);
        }
    }, []);

    const handleLogin = useCallback(() => {
        setUser({ name: "مستخدم جديد", email: `user${Date.now()}@example.com`, plan: Plan.FREE });
        setAuthState(AuthState.AUTHENTICATED);
    }, []);

    const handleAdminLogin = useCallback((username: string, password: string) => {
        const ADMIN_USER = 'Fahim_Nx7';
        const ADMIN_PASS = 'G7r!m4qZ9v#2LpT8';

        if (username === ADMIN_USER && password === ADMIN_PASS) {
            const adminUser: User = { name: "Admin", email: "admin@faheem.ai", plan: Plan.ADMIN };
            setUser(adminUser);
            setAuthState(AuthState.SUBSCRIBED);
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(adminUser));
            setShowAdminLogin(false);
            showNotification('تم تسجيل دخول الأدمن بنجاح.', 'success');
        } else {
            showNotification('اسم المستخدم أو كلمة المرور غير صحيحة.', 'error');
        }
    }, []);

    const handleSubscription = useCallback((code: string) => {
        if (!user) {
            showNotification('حدث خطأ، يرجى تسجيل الدخول مرة أخرى.', 'error');
            return;
        }

        const upperCode = code.trim().toUpperCase();
        const result = activateCode(upperCode, user.email);

        if (result.success && result.plan) {
            const newName = result.clientName || user.name;
            const updatedUser: User = { 
                ...user, 
                name: newName,
                plan: result.plan, 
                expirationDate: result.expirationDate,
                subscriptionDurationDays: result.durationDays
            };
            setUser(updatedUser);
            setAuthState(AuthState.SUBSCRIBED);
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(updatedUser));

            const welcomeMessage = result.clientName
                ? `أهلاً بك، ${result.clientName}! تم تفعيل اشتراكك بنجاح.`
                : 'تم تفعيل الاشتراك بنجاح!';
            showNotification(welcomeMessage, 'success');

        } else {
            showNotification(result.message, 'error');
        }
    }, [user]);
    
    const handleLogout = useCallback(() => {
        setUser(null);
        setAuthState(AuthState.UNAUTHENTICATED);
        setShowAdminLogin(false);
        localStorage.removeItem(USER_SESSION_KEY);
    }, []);

    const renderContent = () => {
        switch (authState) {
            case AuthState.UNAUTHENTICATED:
                if (showAdminLogin) {
                    return <AdminLogin onAdminLogin={handleAdminLogin} onBackToUserLogin={() => setShowAdminLogin(false)} />;
                }
                return <LoginScreen onLogin={handleLogin} onSwitchToAdminLogin={() => setShowAdminLogin(true)} />;
            case AuthState.AUTHENTICATED:
                return <SubscriptionModal onSubmit={handleSubscription} />;
            case AuthState.SUBSCRIBED:
                if (user?.plan === Plan.ADMIN) {
                    return <AdminPanel showNotification={showNotification} />;
                }
                return user ? <MainApp user={user} /> : <LoginScreen onLogin={handleLogin} onSwitchToAdminLogin={() => setShowAdminLogin(true)} />;
            default:
                return <LoginScreen onLogin={handleLogin} onSwitchToAdminLogin={() => setShowAdminLogin(true)} />;
        }
    };

    return (
        <div className="min-h-screen p-4 md:p-8 relative">
            {notification && <Notification message={notification.message} type={notification.type} onDismiss={() => setNotification(null)} />}
            <div className="max-w-4xl mx-auto">
                <Header user={user} onLogout={handleLogout} />
                <main>
                    {renderContent()}
                    {authState === AuthState.UNAUTHENTICATED && (
                         <>
                            <div className="mt-12">
                                <PricingTable />
                            </div>
                            <div className="mt-12">
                                <PaymentInfo />
                            </div>
                        </>
                    )}
                    {authState !== AuthState.UNAUTHENTICATED && user?.plan !== Plan.ADMIN && (
                        <>
                            <div className="mt-12">
                                <PricingTable />
                            </div>
                            <div className="mt-12">
                                <PaymentInfo />
                            </div>
                        </>
                    )}
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default App;
