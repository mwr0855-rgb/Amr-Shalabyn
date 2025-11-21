
import React, { useState, useEffect, useCallback } from 'react';
import { Plan, SubscriptionCode } from '../types';
import { generateNewCode, getAllCodes, deleteCode, getDashboardStats } from '../services/codeService';
import ConfirmationModal from './ConfirmationModal';

const calculateRemainingDays = (expirationDate: string | null): string => {
    if (!expirationDate) return 'N/A';
    const expDate = new Date(expirationDate);
    const now = new Date();
    const diffTime = expDate.getTime() - now.getTime();
    
    if (diffTime <= 0) {
        return 'منتهي الصلاحية';
    }

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `متبقي ${diffDays} يومًا`;
};

const PlanLabel: React.FC<{ plan: Plan }> = ({ plan }) => {
    const styles = {
        [Plan.FREE]: 'bg-gray-100 text-gray-800',
        [Plan.STANDARD]: 'bg-sky-100 text-sky-800',
        [Plan.PRO]: 'bg-green-100 text-green-800',
        [Plan.ADMIN]: ''
    };
    const text = {
        [Plan.FREE]: 'مجانية',
        [Plan.STANDARD]: 'قياسية',
        [Plan.PRO]: 'مميزة',
        [Plan.ADMIN]: ''
    };
    if (!styles[plan]) return null;
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[plan]}`}>{text[plan]}</span>;
};

const CopyIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);


interface AdminPanelProps {
    showNotification: (message: string, type: 'success' | 'error') => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ showNotification }) => {
    const [selectedPlan, setSelectedPlan] = useState<Plan.FREE | Plan.STANDARD | Plan.PRO>(Plan.STANDARD);
    const [duration, setDuration] = useState<number | ''>(3); // For FREE plan
    const [durationType, setDurationType] = useState<'monthly' | 'yearly'>('monthly'); // For PAID plans
    const [clientName, setClientName] = useState('');
    const [codes, setCodes] = useState<SubscriptionCode[]>([]);
    const [stats, setStats] = useState({ total: 0, active: 0, unused: 0 });
    const [codeToDelete, setCodeToDelete] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const refreshData = useCallback(() => {
        setCodes(getAllCodes());
        setStats(getDashboardStats());
    }, []);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    useEffect(() => {
        // Set default duration for free plan when it's selected
        if (selectedPlan === Plan.FREE) {
            setDuration(3);
        }
    }, [selectedPlan]);

    const handleGenerateCode = () => {
        let durationDays: number;

        if (selectedPlan === Plan.FREE) {
            const durationValue = Number(duration);
            if (!durationValue || durationValue < 1) {
                showNotification('الرجاء إدخال مدة صلاحية صالحة (يوم واحد على الأقل).', 'error');
                return;
            }
            durationDays = durationValue;
        } else {
            // For Standard and Pro plans
            durationDays = durationType === 'monthly' ? 30 : 365;
        }

        const newCode = generateNewCode(selectedPlan, durationDays, clientName);
        showNotification(`تم إنشاء الكود بنجاح: ${newCode.code}`, 'success');
        setClientName('');
        refreshData();
    };

    const handleDeleteClick = (code: string) => {
        setCodeToDelete(code);
    };

    const handleConfirmDelete = () => {
        if (codeToDelete) {
            deleteCode(codeToDelete);
            showNotification('تم حذف الكود بنجاح.', 'success');
            setCodeToDelete(null);
            refreshData();
        }
    };

    const handleCancelDelete = () => {
        setCodeToDelete(null);
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code).then(() => {
            showNotification(`تم نسخ الكود: ${code}`, 'success');
        }).catch(() => {
            showNotification('فشل نسخ الكود.', 'error');
        });
    };

    const filteredCodes = codes.filter(code => {
        const term = searchTerm.toLowerCase();
        const codeMatch = code.code.toLowerCase().includes(term);
        const clientMatch = code.clientName?.toLowerCase().includes(term);
        return codeMatch || clientMatch;
    });

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-800">لوحة تحكم الأدمن</h2>
            
            {/* Stats */}
            <section>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-6 rounded-xl shadow-lg text-center">
                        <h3 className="text-gray-500 font-semibold">إجمالي الأكواد</h3>
                        <p className="text-4xl font-bold text-sky-600 mt-2">{stats.total}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg text-center">
                        <h3 className="text-gray-500 font-semibold">الأكواد المُفعّلة</h3>
                        <p className="text-4xl font-bold text-green-600 mt-2">{stats.active}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg text-center">
                        <h3 className="text-gray-500 font-semibold">الأكواد المتاحة</h3>
                        <p className="text-4xl font-bold text-yellow-600 mt-2">{stats.unused}</p>
                    </div>
                </div>
            </section>

            {/* Code Generation */}
            <section className="bg-white p-6 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold mb-4 text-gray-700">إنشاء كود اشتراك جديد</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                        <label htmlFor="planSelect" className="block text-sm font-medium text-gray-700 mb-1">اختر الخطة</label>
                        <select
                            id="planSelect"
                            value={selectedPlan}
                            onChange={(e) => setSelectedPlan(e.target.value as Plan.FREE | Plan.STANDARD | Plan.PRO)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                        >
                            <option value={Plan.FREE}>مجانية</option>
                            <option value={Plan.STANDARD}>قياسية</option>
                            <option value={Plan.PRO}>مميزة</option>
                        </select>
                    </div>
                     <div>
                        <label htmlFor="clientNameInput" className="block text-sm font-medium text-gray-700 mb-1">اسم العميل (اختياري)</label>
                        <input
                            type="text"
                            id="clientNameInput"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="مثال: أحمد محمد"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                        />
                    </div>

                    {selectedPlan === Plan.FREE ? (
                        <div>
                            <label htmlFor="durationInput" className="block text-sm font-medium text-gray-700 mb-1">المدة (أيام)</label>
                            <input
                                type="number"
                                id="durationInput"
                                value={duration}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setDuration(val === '' ? '' : parseInt(val, 10));
                                }}
                                min="1"
                                placeholder="مثال: 3"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            />
                        </div>
                    ) : (
                         <div>
                            <label htmlFor="durationTypeSelect" className="block text-sm font-medium text-gray-700 mb-1">مدة الاشتراك</label>
                            <select
                                id="durationTypeSelect"
                                value={durationType}
                                onChange={(e) => setDurationType(e.target.value as 'monthly' | 'yearly')}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                            >
                                <option value="monthly">شهري (30 يوم)</option>
                                <option value="yearly">سنوي (365 يوم)</option>
                            </select>
                        </div>
                    )}
                    
                    <button
                        onClick={handleGenerateCode}
                        className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 transition-colors w-full"
                    >
                        إنشاء الكود
                    </button>
                </div>
            </section>

            {/* Codes Table */}
            <section className="bg-white p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-gray-700">الأكواد المنشأة</h3>
                     <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="ابحث بالكود أو اسم العميل..."
                        className="w-full max-w-xs p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">الكود</th>
                                <th scope="col" className="px-6 py-3">اسم العميل</th>
                                <th scope="col" className="px-6 py-3">الخطة</th>
                                <th scope="col" className="px-6 py-3">الحالة</th>
                                <th scope="col" className="px-6 py-3">المستخدم</th>
                                <th scope="col" className="px-6 py-3">مدة الصلاحية</th>
                                <th scope="col" className="px-6 py-3">الوقت المتبقي</th>
                                <th scope="col" className="px-6 py-3">إجراء</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCodes.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-8 text-gray-500">
                                        {searchTerm ? "لا توجد نتائج مطابقة لبحثك." : "لم يتم إنشاء أي أكواد بعد."}
                                    </td>
                                </tr>
                            ) : (
                                filteredCodes.map(code => (
                                    <tr key={code.code} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-mono font-bold text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <span>{code.code}</span>
                                                <button 
                                                    onClick={() => handleCopyCode(code.code)}
                                                    className="p-1 text-gray-400 hover:text-sky-600 rounded-md transition-colors"
                                                    title={`نسخ الكود ${code.code}`}
                                                >
                                                    <CopyIcon />
                                                </button>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-gray-700">{code.clientName || 'N/A'}</td>
                                        <td className="px-6 py-4"><PlanLabel plan={code.plan} /></td>
                                        <td className="px-6 py-4">
                                            {code.status === 'active' ? (
                                                <span className="text-green-600 font-semibold">مُفعّل</span>
                                            ) : (
                                                <span className="text-yellow-600 font-semibold">غير مستخدم</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">{code.activatedBy || 'N/A'}</td>
                                        <td className="px-6 py-4 font-semibold">{code.durationDays} يومًا</td>
                                        <td className="px-6 py-4">{calculateRemainingDays(code.expirationDate)}</td>
                                        <td className="px-6 py-4">
                                            <button 
                                                onClick={() => handleDeleteClick(code.code)}
                                                className="font-medium text-red-600 hover:underline"
                                            >
                                                حذف
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {codeToDelete && (
                <ConfirmationModal
                    message={`هل أنت متأكد أنك تريد حذف الكود "${codeToDelete}"؟ لا يمكن التراجع عن هذا الإجراء.`}
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                />
            )}
        </div>
    );
};

export default AdminPanel;