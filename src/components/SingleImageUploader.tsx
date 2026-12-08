import React, { useEffect, useRef, useState } from 'react';
import { showErrorToast } from '../utils/toast';
import { FileToBase64 } from '../utils/compress';
import { ClearIcon } from '../assets/Icon';

interface SingleImageUploadProps {
    setImage: (base64: string | null) => void;
    title: string;
    className?: string;
    previewImage?: string | File | null;
    isEdit?: boolean;
    resetTrigger?: boolean;
    open?: boolean;
}




const SingleImageUpload: React.FC<SingleImageUploadProps> = ({
    setImage,
    title,
    className = "grid grid-cols-1 gap-4",
    previewImage = null,
    resetTrigger = false,
    open = true
}) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (previewImage) {
            if (typeof previewImage === 'string') {
                if (previewImage.startsWith('blob:') && open) {
                    console.log(open, "open")
                    setPreviewUrl(previewImage);
                } else {
                    const img = new Image();
                    img.src = `${previewImage}`;
                    img.onload = () => {
                        setPreviewUrl(`${previewImage}`);
                    };
                    img.onerror = () => {
                        console.error('Image failed to load:', previewImage);
                        setPreviewUrl(null);
                    };
                }
            } else if (previewImage instanceof File) {
                setPreviewUrl(URL.createObjectURL(previewImage));
            }
        } else {
            setPreviewUrl(null);
        }
    }, [previewImage, open]);

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return

        setIsUploading(true)

        try {
            // Check if file is larger than 800KB and reject
            if (file.size > 800 * 1024) {
                showErrorToast("Image size should not exceed 800KB")
                setIsUploading(false)
                event.target.value = ""
                return
            }

            const base64 = await FileToBase64(file)

            setPreviewUrl(base64)
            setImage(base64)
        } catch (err) {
            console.error(err)
            showErrorToast("Failed to upload image")
        }

        event.target.value = ""
        setIsUploading(false)
    }



    useEffect(() => {
        if (!open) {
            setPreviewUrl(null);
            setImage(null);
        }
    }, [open])

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);
    };
    const processFile = async (file: File) => {
        const isValidType = file.type.startsWith('image/');
        const isValidSize = file.size <= 800 * 1024;
      
        if (!isValidSize) {
            showErrorToast('Image size should not exceed 800KB');
            return;
        }

        if (isValidType && isValidSize) {
            const base64 = await FileToBase64(file);
            setPreviewUrl(base64);
            setImage(base64);
        }
    };

    const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);

        const files = event.dataTransfer.files;
        if (files.length > 0) {
            await processFile(files[0]);
        }
    };
    const handleRemoveImage = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        setPreviewUrl(null);
        setImage(null);
    };


    const handleUpload = () => {
        fileInputRef.current?.click();
    };

    useEffect(() => {
        if (resetTrigger) {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
            setPreviewUrl(null);
        }
    }, [resetTrigger, previewUrl]);

    return (
        <div className="flex flex-col items-center space-y-4">
            {/* Title */}
            <div className="text-center">
                <h3 className="text-xl font-bold bg-gradient-to-r from-slate-700 to-blue-600 bg-clip-text text-transparent mb-1">
                    {title}
                </h3>
                <p className="text-sm text-slate-500">Upload an image (max 800KB)</p>
            </div>

            {/* Upload Area */}
            <div className={className}>
                {previewUrl ? (
                    /* Preview Mode */
                    <div className="relative group">
                        <div className="relative w-40 h-40 rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white">
                            <img
                                src={previewUrl}
                                alt="Preview"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                onError={(e) => {
                                    console.error('Error loading image:', previewUrl);
                                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/160';
                                }}
                            />
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <button
                                        type="button"
                                        className="bg-white/90 backdrop-blur-sm text-slate-700 px-3 py-1 rounded-lg text-sm font-medium hover:bg-white transition-colors"
                                        onClick={handleUpload}
                                    >
                                        Replace
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Remove Button */}
                        <button
                            type="button"
                            className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            onClick={handleRemoveImage}
                        >
                            <ClearIcon />
                        </button>
                    </div>
                ) : (
                    /* Upload Mode */
                    <div
                        className={`relative w-40 h-40 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer group ${isDragOver
                            ? 'border-blue-500 bg-blue-50 scale-105 shadow-lg'
                            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                            }`}
                        onClick={handleUpload}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        {/* Background Pattern */}
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl opacity-50"></div>

                        {/* Upload Content */}
                        <div className="relative flex flex-col items-center justify-center h-full p-4">
                            {isUploading ? (
                                /* Loading State */
                                <div className="flex flex-col items-center space-y-2">
                                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                    <p className="text-sm text-slate-600 font-medium">Uploading...</p>
                                </div>
                            ) : (
                                /* Upload Icon and Text */
                                <>
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200 shadow-lg">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-8 w-8 text-white"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                                            />
                                        </svg>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-semibold text-slate-700 mb-1">
                                            {isDragOver ? 'Drop image here' : 'Click to upload'}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            or drag and drop
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Floating Particles Effect */}
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute top-4 left-4 w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-pulse"></div>
                            <div className="absolute top-8 right-6 w-1 h-1 bg-purple-400 rounded-full opacity-40 animate-ping"></div>
                            <div className="absolute bottom-6 left-6 w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-30 animate-pulse"></div>
                        </div>
                    </div>
                )}

                {/* Hidden File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                />
            </div>

            {/* Action Button */}
            <button
                className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                onClick={handleUpload}
                type="button"
                disabled={isUploading}
            >
                {/* Button Background Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                {/* Button Content */}
                <div className="relative flex items-center space-x-2">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                    <span>
                        {isUploading ? 'Uploading...' : previewUrl ? 'Replace Image' : 'Choose Image'}
                    </span>
                </div>
            </button>

            {/* File Format Info */}
            <div className="text-center">
                <p className="text-xs text-slate-400">
                    Supports: JPG, PNG, GIF, WEBP • Max size: 800KB
                </p>
            </div>
        </div>
    );
};

export default SingleImageUpload;