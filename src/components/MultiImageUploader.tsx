import { useEffect, useRef, useState } from 'react';
import { ClearIcon } from '../assets/Icon';
import { BASE_URL } from '../constant/endpoint';
import { showErrorToast } from '../utils/toast';
import { CompressImageToMaxSize } from '../utils/compress';

interface ImagePreview {
  id: string;
  url: string;
  base64: string;
  isExisting: boolean;
}

interface MultipleImageUploadProps {
  setImages: (base64Images: string[]) => void;
  title: string;
  className?: string;
  previewImages?: string[];
  resetTrigger?: boolean;
  maxImages?: number;
}

const MultipleImageUpload: React.FC<MultipleImageUploadProps> = ({
  setImages,
  title,
  className = "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4",
  previewImages = [],
  resetTrigger = false,
  maxImages = 10,
}) => {
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([]);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to convert file to base64'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  // Initialize previews from previewImages prop (base64 strings)
  useEffect(() => {
    if (previewImages && previewImages.length > 0) {
      const previews = previewImages.map((base64, index): ImagePreview => {
        const id = `preview-${index}-${Date.now()}`;
        const url = base64.startsWith('data:') ? base64 : `${BASE_URL}/${base64}`;
        return { id, url, base64, isExisting: true };
      });
      setImagePreviews(previews);
    }
  }, [previewImages]);

  // Update parent component with base64 images
  useEffect(() => {
    const base64Images = imagePreviews.map(preview => preview.base64);
    setImages(base64Images);
  }, [imagePreviews, setImages]);

  const validateFile = (file: File): boolean => {
    if (!file.type.startsWith("image/")) {
      showErrorToast("Please select a valid image file")
      return false
    }

    // Allow up to 10MB input – we will compress later
    if (file.size > 10 * 1024 * 1024) {
      showErrorToast("Image is too large (max 10MB)")
      return false
    }

    return true
  }


  const processFiles = async (files: FileList): Promise<void> => {
    try {
      const fileArray = Array.from(files)
      const currentCount = imagePreviews.length
      const availableSlots = maxImages - currentCount

      if (fileArray.length > availableSlots) {
        showErrorToast(`You can only upload ${availableSlots} more image(s). Maximum ${maxImages} images allowed.`)
        return
      }

      const validFiles = fileArray.filter(validateFile)
      if (validFiles.length === 0) return

      const newPreviews: ImagePreview[] = await Promise.all(
        validFiles.map(async (file): Promise<ImagePreview> => {
          let finalFile = file

          // 👉 Compress if larger than 1MB
          if (file.size > 1024 * 1024) {
            finalFile = await CompressImageToMaxSize(file, 1024, 1024, 0.7)
          }

          // 👉 Still too big after compression
          if (finalFile.size > 1024 * 1024) {
            throw new Error("Image too large after compression")
          }

          const base64 = await fileToBase64(finalFile)
          const url = URL.createObjectURL(finalFile)

          return {
            id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            url,
            base64,
            isExisting: false,
          }
        })
      )

      setImagePreviews(prev => [...prev, ...newPreviews])
    } catch (error) {
      console.error(error)
      showErrorToast("One or more images could not be compressed")
    }
  }


  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    await processFiles(files);
    event.target.value = '';
    setIsUploading(false);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>): Promise<void> => {
    event.preventDefault();
    setIsDragOver(false);
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      setIsUploading(true);
      await processFiles(files);
      setIsUploading(false);
    }
  };

  const handleRemoveImage = (id: string): void => {
    setImagePreviews(prev => {
      const updatedPreviews = prev.filter(preview => {
        if (preview.id === id) {
          if (preview.url.startsWith('blob:')) {
            URL.revokeObjectURL(preview.url);
          }
          return false;
        }
        return true;
      });
      return updatedPreviews;
    });
  };

  const handleUpload = (): void => {
    fileInputRef.current?.click();
  };

  const handleImageError = (id: string): void => {
    setImagePreviews(prev =>
      prev.map(preview =>
        preview.id === id
          ? { ...preview, url: 'https://via.placeholder.com/160?text=Error' }
          : preview
      )
    );
  };

  // Reset functionality
  useEffect(() => {
    if (resetTrigger) {
      imagePreviews.forEach(preview => {
        if (preview.url.startsWith('blob:')) {
          URL.revokeObjectURL(preview.url);
        }
      });
      setImagePreviews([]);
      setImages([]);
    }
  }, [resetTrigger, setImages, imagePreviews]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach(preview => {
        if (preview.url.startsWith('blob:')) {
          URL.revokeObjectURL(preview.url);
        }
      });
    };
  }, [imagePreviews]);

  const canAddMore = imagePreviews.length < maxImages;

  const handleClearAll = (): void => {
    imagePreviews.forEach(preview => {
      if (preview.url.startsWith('blob:')) {
        URL.revokeObjectURL(preview.url);
      }
    });
    setImagePreviews([]);
    setImages([]);
  };

  const handleViewImage = (): void => {
    console.log('Replace functionality can be added here');
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold bg-gradient-to-r from-slate-700 to-blue-600 bg-clip-text text-transparent mb-1">
          {title}
        </h3>
        <p className="text-sm text-slate-500">
          Upload images (max 10MB each) • {imagePreviews.length}/{maxImages} images
        </p>
      </div>
      {imagePreviews.length > 0 && (
        <div className={className}>
          {imagePreviews.map((preview) => (
            <div key={preview.id} className="relative group">
              <div className="relative w-32 h-32 rounded-2xl overflow-hidden shadow-lg ring-2 ring-white">
                <img
                  src={preview.url}
                  alt="Preview"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={() => handleImageError(preview.id)}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      type="button"
                      className="bg-white/90 backdrop-blur-sm text-slate-700 px-2 py-1 rounded-lg text-xs font-medium hover:bg-white transition-colors"
                      onClick={handleViewImage}
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                onClick={() => handleRemoveImage(preview.id)}
              >
                <ClearIcon />
              </button>
            </div>
          ))}
        </div>
      )}
      {canAddMore && (
        <div className="w-full max-w-md">
          <div
            className={`relative w-full h-40 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer group ${isDragOver ? 'border-blue-500 bg-blue-50 scale-105 shadow-lg' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
              }`}
            onClick={handleUpload}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl opacity-50"></div>
            <div className="relative flex flex-col items-center justify-center h-full p-4">
              {isUploading ? (
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-slate-600 font-medium">Uploading...</p>
                </div>
              ) : (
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
                      {isDragOver ? 'Drop images here' : 'Click to upload'}
                    </p>
                    <p className="text-xs text-slate-500">
                      or drag and drop multiple images
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-4 left-4 w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-pulse"></div>
              <div className="absolute top-8 right-6 w-1 h-1 bg-purple-400 rounded-full opacity-40 animate-ping"></div>
              <div className="absolute bottom-6 left-6 w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-30 animate-pulse"></div>
            </div>
          </div>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageUpload}
        className="hidden"
      />
      <div className="flex flex-col sm:flex-row gap-3">
        {canAddMore && (
          <button
            className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            onClick={handleUpload}
            type="button"
            disabled={isUploading}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span>{isUploading ? 'Uploading...' : 'Add More Images'}</span>
            </div>
          </button>
        )}
        {imagePreviews.length > 0 && (
          <button
            className="group relative overflow-hidden bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            onClick={handleClearAll}
            type="button"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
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
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              <span>Clear All</span>
            </div>
          </button>
        )}
      </div>
      <div className="text-center">
        <p className="text-xs text-slate-400">
          Supports: JPG, PNG, GIF, WEBP • Max size: 10MB per image • Max {maxImages} images
        </p>
      </div>
    </div>
  );
};

export default MultipleImageUpload;