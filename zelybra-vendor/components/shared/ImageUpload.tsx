'use client';

import { useRef, useState } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

async function uploadFile(file: File): Promise<string> {
  // Request presigned URL
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ filename: file.name, contentType: file.type, size: file.size }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    // R2 not configured – fall back gracefully, keeping whatever URL was entered
    if (res.status === 503) throw new Error('upload_not_configured');
    throw new Error(err.error ?? 'Upload failed');
  }

  const { uploadUrl, publicUrl } = await res.json();

  // PUT directly to R2
  const put = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });

  if (!put.ok) throw new Error('Failed to upload file to storage');
  return publicUrl;
}

export function ImageUpload({ value, onChange, label = 'Image', className = '' }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlFallback, setShowUrlFallback] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError(null);
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      if (msg === 'upload_not_configured') {
        // R2 not set up – show URL input as fallback
        setShowUrlFallback(true);
        setError('Direct upload not configured. Paste an image URL below.');
      } else {
        setError(msg);
      }
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>

      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-gray-200 h-40 bg-gray-50">
          <img src={value} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2 right-2 px-3 py-1.5 bg-black/50 hover:bg-black/70 rounded-lg text-white text-xs font-medium transition-colors flex items-center gap-1"
          >
            <Upload className="w-3 h-3" /> Replace
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-200 hover:border-purple-400 rounded-xl h-40 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-gray-50 hover:bg-purple-50"
        >
          {isUploading ? (
            <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
          ) : (
            <>
              <ImageIcon className="w-8 h-8 text-gray-400" />
              <p className="text-sm text-gray-500">Click to upload image</p>
              <p className="text-xs text-gray-400">JPG, PNG, WebP · max 10 MB</p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* URL fallback input */}
      {(showUrlFallback || (!value && !isUploading)) && (
        <div className="mt-2">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="or paste image URL..."
            className="block w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

interface MultiImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  label?: string;
}

export function MultiImageUpload({ value, onChange, max = 10, label = 'Gallery Images' }: MultiImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = max - value.length;
    const toUpload = files.slice(0, remaining);

    setUploading(true);
    setError(null);
    try {
      const urls = await Promise.all(toUpload.map(uploadFile));
      onChange([...value, ...urls]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      if (msg === 'upload_not_configured') {
        setError('Direct upload not configured. Add image URLs individually using the text inputs below.');
      } else {
        setError(msg);
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = (idx: number) => onChange(value.filter((_, i) => i !== idx));
  const updateUrl = (idx: number, url: string) => {
    const next = [...value];
    next[idx] = url;
    onChange(next);
  };
  const addEmpty = () => onChange([...value, '']);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <span className="text-xs text-gray-400">{value.length}/{max}</span>
      </div>

      {/* Thumbnail grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
          {value.map((url, idx) => (
            <div key={idx} className="relative rounded-xl overflow-hidden border border-gray-200 aspect-square bg-gray-50">
              {url ? (
                <img src={url} alt="" className="w-full h-full object-cover" />
              ) : (
                <input
                  type="url"
                  placeholder="Paste URL..."
                  className="w-full h-full px-2 text-xs border-0 focus:ring-0 bg-transparent"
                  onChange={(e) => updateUrl(idx, e.target.value)}
                />
              )}
              <button
                type="button"
                onClick={() => remove(idx)}
                className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/70 rounded-full text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload + add buttons */}
      {value.length < max && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:border-purple-400 rounded-lg text-sm text-gray-600 hover:text-purple-600 transition-colors disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Upload files
          </button>
          <button
            type="button"
            onClick={addEmpty}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 hover:border-purple-400 rounded-lg text-sm text-gray-600 hover:text-purple-600 transition-colors"
          >
            + Add URL
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
