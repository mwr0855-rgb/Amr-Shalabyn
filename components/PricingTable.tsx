
import React, { useState } from 'react';

const CheckIcon: React.FC = () => (
    <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
    </svg>
);

interface PlanCardProps {
    title: string;
    price: string;
    period: string;
    features: string[];
    isFeatured?: boolean;
    buttonLink?: string;
    isYearly?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({ title, price, period, features, isFeatured = false, buttonLink, isYearly = false }) => {
    const buttonClasses = `w-full block text-center p-3 rounded-lg font-bold text-lg transition-transform transform hover:scale-105 ${isFeatured ? 'bg-white text-sky-600' : 'bg-green-600 text-white'}`;
    
    return (
        <div className={`relative rounded-2xl p-6 border flex flex-col ${isFeatured ? 'bg-sky-500 text-white border-sky-600 shadow-2xl scale-105' : 'bg-white border-gray-200 shadow-lg'}`}>
            {isFeatured && isYearly && title === "الخطة المميزة" && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-300 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    الأفضل قيمة والأسرع
                </div>
            )}
             {isFeatured && isYearly && title !== "الخطة المميزة" && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-300 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    الأكثر توفيراً
                </div>
            )}
            <div className="flex-grow">
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className={`text-4xl font-black my-4 ${isFeatured ? 'text-white' : 'text-gray-800'}`}>
                    {price} <span className={`text-lg font-medium ${isFeatured ? 'text-sky-200' : 'text-gray-500'}`}>{period}</span>
                </p>
                <ul className="space-y-3 mb-6">
                    {features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <CheckIcon />
                            <span dangerouslySetInnerHTML={{ __html: feature }} />
                        </li>
                    ))}
                </ul>
            </div>
            {buttonLink ? (
                <a href={buttonLink} target="_blank" rel="noopener noreferrer" className={buttonClasses}>
                    اطلب كود تجريبي
                </a>
            ) : (
                <button className={buttonClasses}>
                    ابدأ الآن
                </button>
            )}
        </div>
    );
};


const PricingTable: React.FC = () => {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const whatsappLinkForFreePlan = `https://wa.me/2001090991769?text=${encodeURIComponent("أرغب في الحصول على كود تجريبي لتطبيق فهيم AI.")}`;

    const plans = {
        monthly: [
            {
                title: "الخطة المجانية",
                price: "مجانية",
                period: "(تجريبية)",
                features: [
                    "حل <strong>5 أسئلة</strong> يوميًا",
                    "تحليل صورتين مجانًا في الشهر",
                    "نموذج ذكاء اصطناعي أساسي",
                    "شات تعليمي محدود (<strong>5 رسائل</strong> لكل تحليل)"
                ],
                buttonLink: whatsappLinkForFreePlan
            },
            {
                title: "الخطة القياسية",
                price: "100 جنيه",
                period: "شهريًا",
                features: [
                    "<strong>تحليل غير محدود</strong> للصور والأسئلة",
                    "<strong>250 رسالة شات</strong> شهريًا مع المدرس الخصوصي",
                    "نموذج ذكاء اصطناعي متقدم وسريع (Flash)",
                    "دعم فني عبر البريد الإلكتروني"
                ],
                isFeatured: true,
            },
            {
                title: "الخطة المميزة",
                price: "250 جنيه",
                period: "شهريًا",
                features: [
                    "<strong>كل شيء في الخطة القياسية، بالإضافة إلى:</strong>",
                    "<strong>شات تعليمي غير محدود</strong> وبقوة فائقة",
                    "<strong>أقوى وأسرع نموذج ذكاء اصطناعي (Pro)</strong>",
                    "نتائج فائقة الدقة وتحليل عميق",
                    "دعم فني مباشر وفوري (واتساب)"
                ],
            }
        ],
        yearly: [
            {
                title: "الخطة المجانية",
                price: "مجانية",
                period: "(تجريبية)",
                features: [
                    "حل <strong>5 أسئلة</strong> يوميًا",
                    "تحليل صورتين مجانًا في الشهر",
                    "نموذج ذكاء اصطناعي أساسي",
                    "شات تعليمي محدود (<strong>5 رسائل</strong> لكل تحليل)"
                ],
                buttonLink: whatsappLinkForFreePlan
            },
            {
                title: "الخطة القياسية",
                price: "1000 جنيه",
                period: "سنويًا",
                features: [
                    "<strong>تحليل غير محدود</strong> للصور والأسئلة",
                    "<strong>2500 رسالة شات</strong> سنويًا مع المدرس الخصوصي",
                    "نموذج ذكاء اصطناعي متقدم وسريع (Flash)",
                    "دعم فني عبر البريد الإلكتروني"
                ],
                isFeatured: true,
            },
            {
                title: "الخطة المميزة",
                price: "2500 جنيه",
                period: "سنويًا",
                features: [
                    "<strong>كل شيء في الخطة القياسية، بالإضافة إلى:</strong>",
                    "<strong>شات تعليمي غير محدود</strong> وبقوة فائقة",
                    "<strong>أقوى وأسرع نموذج ذكاء اصطناعي (Pro)</strong>",
                    "نتائج فائقة الدقة وتحليل عميق",
                    "دعم فني مباشر وفوري (واتساب)"
                ],
                 isFeatured: true,
            }
        ]
    };
    
    return (
        <section className="bg-transparent p-6 md:p-8 rounded-2xl">
            <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2">💎 خطط الاشتراك في منصة فهيم</h2>
            <p className="text-center text-gray-500 mb-8">اختر الخطة التي تناسب احتياجاتك التعليمية.</p>

            {/* Billing Cycle Toggle */}
            <div className="flex justify-center items-center mb-10">
                <div className="relative flex items-center bg-gray-200 rounded-full p-1">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`relative z-10 w-24 py-2 rounded-full text-sm font-bold transition-colors ${billingCycle === 'monthly' ? 'text-white' : 'text-gray-600'}`}
                    >
                        شهريًا
                    </button>
                    <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`relative z-10 w-24 py-2 rounded-full text-sm font-bold transition-colors ${billingCycle === 'yearly' ? 'text-white' : 'text-gray-600'}`}
                    >
                        سنويًا
                    </button>
                    <span
                        className={`absolute top-1 bottom-1 bg-sky-500 rounded-full transition-transform duration-300 ease-in-out w-24 ${billingCycle === 'yearly' ? 'transform translate-x-full' : ''}`}
                    ></span>
                </div>
                 <span className="ml-4 bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full">وفر شهرين!</span>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 items-start">
                {plans[billingCycle].map((plan, index) => (
                    <PlanCard 
                        key={index}
                        title={plan.title}
                        price={plan.price}
                        period={plan.period}
                        features={plan.features}
                        isFeatured={plan.isFeatured}
                        buttonLink={plan.buttonLink}
                        isYearly={billingCycle === 'yearly'}
                    />
                ))}
            </div>
        </section>
    );
};

export default PricingTable;