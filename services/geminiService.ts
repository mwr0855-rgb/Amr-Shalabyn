
import { GoogleGenAI } from "@google/genai";
import { Plan, ChatMessage } from '../types';

// IMPORTANT: This API key must be set in your Netlify environment variables.
const apiKey = process.env.API_KEY;

if (!apiKey) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey });

const getModelForPlan = (plan: Plan): string => {
    switch (plan) {
        case Plan.PRO:
            return 'gemini-2.5-pro';
        case Plan.STANDARD:
            return 'gemini-2.5-flash';
        case Plan.FREE:
            return 'gemini-2.5-flash';
        default:
            return 'gemini-2.5-flash';
    }
};


export const analyzeImageAndPrompt = async (
    prompt: string,
    imageBase64: string,
    mimeType: string,
    plan: Plan
): Promise<string> => {
    
    const systemPrompt = "You are 'Faheem AI', a world-class educational assistant. Your purpose is to analyze an image and a user's question, then provide a comprehensive, step-by-step explanation in clear, expert-level Arabic. Your explanation must be pedagogical, focusing on teaching the core concepts behind the solution. Structure your response using Markdown for clarity, including headings, lists, and bold text. Always provide the final answer clearly. The main section for the solution steps should be under a heading titled '## خطوات الحل'. Be precise, accurate, and encouraging.";
    
    const model = getModelForPlan(plan);

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: [{
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: imageBase64,
                            mimeType: mimeType,
                        },
                    },
                ],
            }],
            config: {
                systemInstruction: systemPrompt,
            }
        });

        const text = response.text;
        if (!text) {
            return "لم يتمكن الذكاء الاصطناعي من تقديم إجابة. قد تكون الصورة غير واضحة أو أن السؤال معقد للغاية. يرجى المحاولة مرة أخرى.";
        }
        return text;

    } catch (error) {
        console.error("Gemini API call failed:", error);
        if (error instanceof Error && error.message.includes('API key not valid')) {
             return "حدث خطأ في المصادقة: مفتاح API غير صالح. يرجى مراجعة الإعدادات.";
        }
        return `حدث خطأ فني أثناء التواصل مع الذكاء الاصطناعي. يرجى المحاولة مرة أخرى لاحقًا. التفاصيل: ${error instanceof Error ? error.message : String(error)}`;
    }
};

export const continueConversation = async (
    history: ChatMessage[],
    plan: Plan
): Promise<string> => {
    
    const systemPrompt = "You are 'Faheem AI', acting as a helpful and patient tutor. Your previous explanation about an image is the context. Now, answer the user's follow-up questions clearly and concisely. Explain concepts step-by-step as if you are a real teacher. Use Arabic. Structure your response using simple Markdown for clarity.";

    const model = getModelForPlan(plan);

    const contents = history.map(item => ({
        role: item.role,
        parts: [{ text: item.content }]
    }));

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: contents,
            config: {
                systemInstruction: systemPrompt,
            }
        });

        const text = response.text;
        if (!text) {
            return "آسف، لم أتمكن من فهم السؤال. هل يمكنك إعادة صياغته؟";
        }
        return text;

    } catch (error) {
        console.error("Gemini API chat call failed:", error);
        return `حدث خطأ فني أثناء المحادثة. التفاصيل: ${error instanceof Error ? error.message : String(error)}`;
    }
};