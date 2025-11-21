
import React from 'react';

interface ResultsDisplayProps {
    result: string;
    isLoading: boolean;
}

// A simple component to render markdown-like text to HTML
const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    const lines = text.split('\n');

    const elements = lines.map((line, index) => {
        line = line.trim();
        if (line.startsWith('### ')) {
            return <h3 key={index} className="text-xl font-bold mt-4 mb-2">{line.substring(4)}</h3>;
        }
        if (line.startsWith('## ')) {
            return <h2 key={index} className="text-2xl font-bold mt-6 mb-3 border-r-4 border-green-600 pr-3">{line.substring(3)}</h2>;
        }
        if (line.startsWith('# ')) {
            return <h1 key={index} className="text-3xl font-bold mt-8 mb-4">{line.substring(2)}</h1>;
        }
        if (line.match(/^\d+\.\s/)) {
            return <p key={index} className="mb-2 bg-green-50 border-r-4 border-green-500 p-3 rounded-md">{line}</p>;
        }
        if (line.startsWith('* ')) {
             return <li key={index} className="ml-5 mb-1 list-disc">{line.substring(2)}</li>;
        }
        if (line.startsWith('- ')) {
             return <li key={index} className="ml-5 mb-1 list-disc">{line.substring(2)}</li>;
        }
        if (line.includes('**')) {
           const parts = line.split('**');
           return (
             <p key={index} className="my-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold">$1</strong>') }} />
           );
        }
        return <p key={index} className="my-2 leading-relaxed">{line}</p>;
    });

    return <>{elements}</>;
};


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, isLoading }) => {
    
    const handleCopy = () => {
        navigator.clipboard.writeText(result)
            .then(() => alert("تم نسخ الشرح بنجاح!"))
            .catch(err => alert("فشل النسخ."));
    };

    if (isLoading) {
        return (
            <div className="text-gray-800 min-h-[200px] flex flex-col items-center justify-center text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-600 font-medium">جاري التحليل... يقوم فهيم بالتفكير في أفضل شرح لك.</p>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="text-gray-800 min-h-[200px] flex items-center justify-center text-center p-4 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-gray-500">سيظهر الشرح المفصل والإجابة خطوة بخطوة هنا بعد التحليل.</p>
            </div>
        );
    }

    return (
        <div className="relative">
             <button
                onClick={handleCopy}
                className="absolute top-0 left-0 bg-gray-200 text-gray-700 px-3 py-1 rounded-lg text-sm font-bold hover:bg-gray-300 transition-colors"
                aria-label="نسخ الشرح"
            >
                نسخ الشرح
            </button>
            <div className="text-gray-800 p-4 rounded-xl prose prose-lg max-w-none border bg-white mt-10">
                <MarkdownRenderer text={result} />
            </div>
        </div>
    );
};

export default ResultsDisplay;