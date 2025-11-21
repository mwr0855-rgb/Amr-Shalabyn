
import React, { useState, useCallback } from 'react';

interface ImageUploaderProps {
    onFileSelect: (data: { base64: string; mimeType: string; name: string } | null) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect }) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const handleFile = useCallback((file: File) => {
        if (!file || !file.type.startsWith('image/')) {
            alert("الرجاء رفع ملف صورة صالح (JPG, PNG, WEBP, etc.).");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            // More robustly find the start of the base64 data
            const commaIndex = result.indexOf(',');
            
            if (commaIndex === -1 || commaIndex + 1 >= result.length) {
                console.error("Invalid Data URL format from FileReader");
                alert("حدث خطأ أثناء معالجة الصورة. قد يكون الملف تالفًا.");
                onFileSelect(null);
                return;
            }

            const base64 = result.substring(commaIndex + 1);
            onFileSelect({ base64, mimeType: file.type, name: file.name });
            setFileName(file.name);
            setPreview(result);
        };
        reader.onerror = (error) => {
            console.error("FileReader error:", error);
            alert("فشل في قراءة الملف. يرجى التحقق من أذونات الملف والمحاولة مرة أخرى.");
            onFileSelect(null);
        };
        reader.readAsDataURL(file);
    }, [onFileSelect]);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    }, [handleFile]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    return (
        <div>
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`cursor-pointer p-8 text-center rounded-xl bg-gray-50 border-2 border-dashed ${isDragOver ? 'border-sky-500 bg-sky-50' : 'border-gray-300'} transition-all duration-300`}
            >
                <input
                    type="file"
                    id="fileInput"
                    accept="image/*"
                    className="hidden"
                    onChange={handleChange}
                />
                <label htmlFor="fileInput" className="cursor-pointer">
                    <svg className="mx-auto h-12 w-12 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 014 9H5a4 4 0 01-1-7.897"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2 2m-2-2v6"></path></svg>
                    <p className="mt-2 text-gray-600 font-medium">
                        {fileName ? <span className="text-green-600">تم رفع: {fileName}</span> : 'اسحب وأفلت صورة هنا، أو انقر للرفع'}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">مدعوم: JPG, PNG, WEBP</p>
                </label>
            </div>
            {preview && (
                <div className="mt-6 text-center">
                    <img src={preview} alt="معاينة الصورة" className="max-w-full h-auto max-h-64 object-contain rounded-lg shadow-md mx-auto" />
                </div>
            )}
        </div>
    );
};

export default ImageUploader;
