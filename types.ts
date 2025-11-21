
export enum AuthState {
    UNAUTHENTICATED,
    AUTHENTICATED,
    SUBSCRIBED
}

export enum Plan {
    FREE = "الخطة المجانية",
    STANDARD = "الخطة القياسية",
    PRO = "الخطة المميزة",
    ADMIN = "خطة الأدمن"
}

export interface User {
    name: string;
    email: string;
    plan: Plan;
    expirationDate?: string | null;
    subscriptionDurationDays?: number;
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export interface Usage {
    // For FREE plan
    questionsToday: number;
    lastQuestionDate: string; // YYYY-MM-DD
    imagesThisMonth: number;
    lastImageMonth: string; // YYYY-MM
    
    // For STANDARD/PRO plan
    analysesCount: number;
    chatMessagesCount: number;
    linkedExpirationDate: string | null; // Tracks which subscription period the counts are for
}


export interface SubscriptionCode {
    code: string;
    plan: Plan.STANDARD | Plan.PRO | Plan.FREE;
    durationDays: number;
    status: 'unused' | 'active';
    activatedBy: string | null;
    activationDate: string | null;
    expirationDate: string | null;
    clientName?: string;
}

export const USAGE_LIMITS = {
    [Plan.FREE]: {
        questions: 5,       // Per day
        images: 2,          // Per month
        chatMessages: 5,    // Per analysis session
    },
    [Plan.STANDARD]: {
        analyses: Infinity,
        chatMessagesMonthly: 250,
        chatMessagesYearly: 2500,
        images: Infinity,
    },
    [Plan.PRO]: {
        analyses: Infinity,
        images: Infinity,
        chatMessages: Infinity,
    },
    [Plan.ADMIN]: {
        analyses: Infinity,
        images: Infinity,
        chatMessages: Infinity,
    }
};