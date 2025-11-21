
import { Plan, SubscriptionCode } from '../types';

const CODES_STORAGE_KEY = 'faheem_ai_codes';

// Helper function to get all codes from localStorage
const getCodes = (): SubscriptionCode[] => {
    try {
        const codesJson = localStorage.getItem(CODES_STORAGE_KEY);
        return codesJson ? JSON.parse(codesJson) : [];
    } catch (error) {
        console.error("Failed to parse codes from localStorage", error);
        return [];
    }
};

// Helper function to save all codes to localStorage
const saveCodes = (codes: SubscriptionCode[]): void => {
    localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(codes));
};

// Generate a new code and save it
export const generateNewCode = (plan: Plan.STANDARD | Plan.PRO | Plan.FREE, durationDays: number, clientName?: string): SubscriptionCode => {
    const allCodes = getCodes();
    
    let prefix = 'GEN-';
    if (plan === Plan.STANDARD) prefix = 'STD-';
    if (plan === Plan.PRO) prefix = 'PRO-';
    if (plan === Plan.FREE) prefix = 'FREE-';
    
    let newCodeStr: string;
    do {
        const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase();
        newCodeStr = `${prefix}${randomPart}`;
    } while (allCodes.some(c => c.code === newCodeStr)); // Ensure uniqueness

    const newCode: SubscriptionCode = {
        code: newCodeStr,
        plan: plan,
        durationDays: durationDays,
        status: 'unused',
        activatedBy: null,
        activationDate: null,
        expirationDate: null,
        clientName: clientName?.trim() || undefined,
    };
    
    saveCodes([newCode, ...allCodes]);
    return newCode;
};

// Activate a code for a user
export const activateCode = (codeToActivate: string, userEmail: string): { success: boolean; plan?: Plan; message: string; expirationDate?: string; durationDays?: number; clientName?: string } => {
    const allCodes = getCodes();
    const codeIndex = allCodes.findIndex(c => c.code.toUpperCase() === codeToActivate.toUpperCase());

    if (codeIndex === -1) {
        return { success: false, message: 'رمز الاشتراك غير موجود.' };
    }

    const code = allCodes[codeIndex];
    if (code.status !== 'unused') {
        return { success: false, message: 'هذا الرمز تم استخدامه بالفعل.' };
    }
    
    const activationDate = new Date();
    const expirationDate = new Date(activationDate);
    expirationDate.setDate(activationDate.getDate() + code.durationDays);

    allCodes[codeIndex] = {
        ...code,
        status: 'active',
        activatedBy: userEmail,
        activationDate: activationDate.toISOString(),
        expirationDate: expirationDate.toISOString(),
    };

    saveCodes(allCodes);
    return { 
        success: true, 
        plan: code.plan, 
        message: 'تم تفعيل الاشتراك بنجاح!',
        expirationDate: expirationDate.toISOString(),
        durationDays: code.durationDays,
        clientName: code.clientName
    };
};

// Delete a code
export const deleteCode = (codeToDelete: string): void => {
    let allCodes = getCodes();
    const updatedCodes = allCodes.filter(c => c.code !== codeToDelete);
    saveCodes(updatedCodes);
};

// Get all codes
export const getAllCodes = (): SubscriptionCode[] => {
    return getCodes().sort((a, b) => {
        if (a.status === 'unused' && b.status === 'active') return -1;
        if (a.status === 'active' && b.status === 'unused') return 1;
        return b.activationDate?.localeCompare(a.activationDate || '') || 0;
    });
};

// Get dashboard stats
export const getDashboardStats = (): { total: number; active: number; unused: number } => {
    const allCodes = getCodes();
    const total = allCodes.length;
    const active = allCodes.filter(c => c.status === 'active').length;
    const unused = total - active;
    return { total, active, unused };
};