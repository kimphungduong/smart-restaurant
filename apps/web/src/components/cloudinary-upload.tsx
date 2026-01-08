import { useState, useRef } from 'react';
import { FiUploadCloud, FiX, FiStar, FiCheck, FiLoader } from 'react-icons/fi';

interface CloudinaryUploadProps {
  value: string[]; // Array of photo URLs
  onChange: (urls: string[]) => void;
  primaryIndex?: number;
  onPrimaryChange?: (index: number) => void;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  className?: string;
}

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dz8u6d4pr';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'uppaedmp';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_DEFAULT = 5; // MB

export default function CloudinaryUpload({
  value = [],
  onChange,
  primaryIndex = 0,
  onPrimaryChange,
  multiple = true,
  maxFiles = 5,
  maxSizeMB = MAX_SIZE_DEFAULT,
  className = '',
}: CloudinaryUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `Định dạng không hợp lệ: ${file.type}. Chỉ chấp nhận JPG, PNG, WebP.`;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File quá lớn: ${(file.size / 1024 / 1024).toFixed(2)}MB. Tối đa ${maxSizeMB}MB.`;
    }
    return null;
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', 'menu-items');

    const response = await fetch(UPLOAD_URL, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const data = await response.json();
    return data.secure_url;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Check max files limit
    if (value.length + files.length > maxFiles) {
      setError(`Tối đa ${maxFiles} ảnh. Đã có ${value.length} ảnh.`);
      return;
    }

    // Validate all files first
    for (const file of files) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError(null);
    setUploading(true);
    setUploadProgress(0);

    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadToCloudinary(files[i]);
        newUrls.push(url);
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }

      onChange([...value, ...newUrls]);
    } catch (err) {
      setError('Lỗi upload ảnh. Vui lòng thử lại.');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removePhoto = (index: number) => {
    const newValue = value.filter((_, i) => i !== index);
    onChange(newValue);
    
    // Adjust primary index if needed
    if (onPrimaryChange && primaryIndex >= index && primaryIndex > 0) {
      onPrimaryChange(primaryIndex - 1);
    }
  };

  const setPrimary = (index: number) => {
    if (onPrimaryChange) {
      onPrimaryChange(index);
    }
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Upload area */}
      <div
        className={`relative w-full min-h-[80px] bg-[#faf9f8] rounded-lg border-2 border-dashed 
          ${uploading ? 'border-primary/50 bg-primary/5' : 'border-[#e6e2de] hover:border-primary'} 
          cursor-pointer flex flex-col items-center justify-center p-3 transition-all`}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <FiLoader className="text-3xl text-primary animate-spin" />
            <p className="text-sm text-[#181411]">Đang upload... {uploadProgress}%</p>
            <div className="w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <FiUploadCloud className="text-2xl text-primary mb-1" />
            <p className="text-[#181411] font-medium text-sm">
              {value.length > 0 ? 'Thêm ảnh' : 'Kéo thả hoặc nhấn để chọn'}
            </p>
            <p className="text-[#8c725f] text-[10px] mt-1">
              PNG, JPG, WEBP (Tối đa {maxSizeMB}MB, {maxFiles} ảnh)
            </p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
          disabled={uploading}
        />
      </div>

      {/* Error message */}
      {error && (
        <p className="text-red-500 text-xs">{error}</p>
      )}

      {/* Photo grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5">
          {value.map((url, index) => (
            <div key={url} className="relative aspect-square group">
              <img
                src={url}
                alt={`Photo ${index + 1}`}
                className="w-full h-full object-cover rounded-lg"
              />
              
              {/* Primary badge */}
              {index === primaryIndex && (
                <div className="absolute top-1 left-1 bg-primary text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <FiStar className="text-[10px]" />
                  Chính
                </div>
              )}

              {/* Hover overlay with actions */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                {index !== primaryIndex && onPrimaryChange && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPrimary(index); }}
                    className="p-1.5 bg-white rounded-full text-primary hover:bg-primary hover:text-white transition-colors"
                    title="Đặt làm ảnh chính"
                  >
                    <FiCheck className="text-sm" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removePhoto(index); }}
                  className="p-1.5 bg-white rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                  title="Xóa ảnh"
                >
                  <FiX className="text-sm" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
