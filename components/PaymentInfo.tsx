
import React from 'react';

const PaymentInfo: React.FC = () => {
    const vodafoneNumber = "01090991769";
    const instapayLink = "https://ipn.eg/S/amrabushalaby010/instapay/016Jbg";
    const whatsappLink = `https://wa.me/20${vodafoneNumber}?text=${encodeURIComponent("أرغب في الاشتراك في خطة فهيم AI. لقد قمت بالتحويل وأرفقت إيصال الدفع.")}`;

    return (
        <section className="bg-white p-6 md:p-8 rounded-2xl shadow-xl mt-8">
            <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-6">كيفية الاشتراك والدفع</h2>
            <div className="grid md:grid-cols-2 gap-8 text-center">
                
                {/* Payment Methods */}
                <div className="bg-gray-50 p-6 rounded-lg border">
                    <h3 className="text-xl font-bold mb-4">1. اختر طريقة الدفع</h3>
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-lg">فودافون كاش</h4>
                            <p className="text-2xl font-mono font-bold text-red-600">{vodafoneNumber}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg">إنستا باي (InstaPay)</h4>
                            <p className="text-sm text-gray-500 mb-2">اضغط على الرابط للدفع:</p>
                            <a href={instapayLink} target="_blank" rel="noopener noreferrer" className="text-sky-600 font-bold break-all hover:underline">amrabushalaby010@instapay</a>
                        </div>
                    </div>
                </div>

                {/* Activation Steps */}
                <div className="bg-gray-50 p-6 rounded-lg border">
                    <h3 className="text-xl font-bold mb-4">2. أرسل الإيصال للتفعيل</h3>
                    <p className="mb-4">بعد إتمام عملية الدفع، يرجى إرسال لقطة شاشة (سكرين شوت) من إيصال التحويل على واتساب لتستلم كود التفعيل الخاص بك فوراً.</p>
                    <a href={whatsappLink} target="_blank" rel="noopener noreferrer" 
                       className="inline-block bg-green-500 text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-green-600 transition-transform transform hover:scale-105">
                        إرسال الإيصال عبر واتساب
                    </a>
                </div>

            </div>
        </section>
    );
};

export default PaymentInfo;