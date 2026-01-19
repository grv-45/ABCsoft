import React, { useRef, useState } from 'react';
import { Upload, X, Check, AlertCircle, Loader2 } from 'lucide-react';
import { productApi } from '../services/api';

interface FileUploadProps {
    onUploadSuccess: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Reset states
        setError(null);
        setSuccess(null);
        setLoading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            await productApi.importData(formData);
            setSuccess(`Successfully imported ${file.name}`);
            onUploadSuccess();
        } catch (err: any) {
            console.error(err);
            const msg = err.response?.data?.message || err.message || 'Failed to upload file';
            setError(msg);
        } finally {
            setLoading(false);
            // Clear input so same file can be selected again if needed
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="relative">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv,.xlsx"
                className="hidden"
            />

            <button
                onClick={handleButtonClick}
                disabled={loading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg shadow-sm transition-all font-medium disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                Import Data
            </button>

            {/* Toast/Notification area for upload status (simplified inline for now) */}
            {(error || success) && (
                <div className={`absolute top-full right-0 mt-3 p-4 rounded-lg shadow-lg border w-80 z-50 flex items-start gap-3 ${error ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
                    <div className="mt-0.5">
                        {error ? <AlertCircle size={18} /> : <Check size={18} />}
                    </div>
                    <div className="flex-1 text-sm">{error || success}</div>
                    <button
                        onClick={() => { setError(null); setSuccess(null); }}
                        className={`hover:bg-black/5 rounded p-1 ${error ? 'text-red-800' : 'text-green-800'}`}
                    >
                        <X size={14} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
