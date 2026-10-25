import React, { useState, useRef } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { UploadCloud, Image as ImageIcon, Trash2, ArrowDown, Settings, Maximize } from 'lucide-react';
import JSZip from 'jszip';

interface SvgConverterPageProps {
  route: RouteDefinition;
}

interface ImageFile {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl: string;
}

export const SvgConverterPage: React.FC<SvgConverterPageProps> = ({ route }) => {
  const [files, setFiles] = useState<ImageFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(2); // 2x by default for crisp SVGs
  const [format, setFormat] = useState<'image/png' | 'image/webp'>('image/png');
  const [quality, setQuality] = useState<number>(90);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles) return;

    const newFiles: ImageFile[] = Array.from(uploadedFiles)
      .filter(f => f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg'))
      .map(file => {
        const url = URL.createObjectURL(file);
        return {
          id: Math.random().toString(36).substring(7),
          file,
          name: file.name,
          size: file.size,
          previewUrl: url
        };
      });

    if (newFiles.length === 0) {
      setError("Please upload valid SVG files only.");
    } else {
      setFiles(prev => [...prev, ...newFiles]);
      setError(null);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => {
      const filtered = prev.filter(f => {
        if (f.id === id) {
          URL.revokeObjectURL(f.previewUrl);
          return false;
        }
        return true;
      });
      return filtered;
    });
  };

  const convertSvgToRaster = (fileInfo: ImageFile, mimeType: string, q: number, s: number): Promise<{name: string, blob: Blob}> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width * s;
        canvas.height = img.height * s;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        // Draw image onto canvas with scaling
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          if (blob) {
            const ext = mimeType === 'image/webp' ? 'webp' : 'png';
            resolve({
              name: fileInfo.name.replace(/\.svg$/i, `.${ext}`),
              blob
            });
          } else {
            reject(new Error("Canvas toBlob failed"));
          }
        }, mimeType, q / 100);
      };

      img.onerror = () => reject(new Error(`Failed to load SVG ${fileInfo.name}`));
      img.src = fileInfo.previewUrl;
    });
  };

  const processConversion = async () => {
    if (files.length === 0) return;

    setIsProcessing(true);
    setError(null);

    try {
      if (files.length === 1) {
        // Single file - direct download
        const { name, blob } = await convertSvgToRaster(files[0], format, quality, scale);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        // Batch conversion - download as zip
        const zip = new JSZip();
        for (const file of files) {
          try {
            const { name, blob } = await convertSvgToRaster(file, format, quality, scale);
            zip.file(name, blob);
          } catch (err) {
            console.error(err);
            // We just skip failing ones in batch, but ideally notify user
          }
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `converted-images-${Date.now()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to convert one or more images.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolPageTemplate
      route={route}
      mode={'unit' as any}
      onModeChange={() => {}}
      onReset={() => {}}
      onShare={() => {}}
      presetRow={<></>}
      inputsPanel={
        <>

      <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden mb-8">
        <div className="p-6 sm:p-8 md:p-10 space-y-8">

          {/* Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-slate-400" />
                Output Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="image/png">PNG (Lossless/Transparent)</option>
                <option value="image/webp">WebP (Optimized)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                <Maximize className="w-4 h-4 text-slate-400" />
                Scale Factor ({scale}x)
              </label>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mt-2"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1.5 px-1">
                <span>0.5x</span>
                <span>5x</span>
                <span>10x</span>
              </div>
            </div>

            <div className={format === 'image/webp' ? 'opacity-100' : 'opacity-40 pointer-events-none'}>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Quality ({quality}%)
              </label>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mt-2"
              />
               <div className="flex justify-between text-xs text-slate-500 mt-1.5 px-1">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>
          </div>

          {/* Upload Area */}
          <div
            className="border-2 border-dashed border-slate-300 rounded-2xl p-10 text-center hover:border-slate-400 transition-colors cursor-pointer bg-slate-50/50"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              multiple
              accept=".svg, image/svg+xml"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <div className="w-14 h-14 bg-white shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <UploadCloud className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">
              Upload SVG Graphics
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Select one or multiple vector SVGs to batch convert directly in your browser.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-start gap-2">
              <span className="font-semibold mt-0.5">Error:</span>
              <span>{error}</span>
            </div>
          )}

          {/* File Grid */}
          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                  {files.length} Vector{files.length !== 1 && 's'} Ready
                </h4>
                <button
                  onClick={() => setFiles([])}
                  className="text-sm text-red-500 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {files.map((f) => (
                  <div key={f.id} className="relative group bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-sm aspect-square flex flex-col">
                    <div className="flex-1 p-4 flex items-center justify-center bg-white checkerboard-bg">
                      <img src={f.previewUrl} alt={f.name} className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 truncate flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 shrink-0 opacity-50" />
                      <span className="truncate">{f.name}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(f.id);
                      }}
                      className="absolute top-2 right-2 w-7 h-7 bg-white/90 shadow-sm text-slate-400 hover:text-red-500 hover:bg-white rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {files.length > 0 && (
            <button
              onClick={processConversion}
              disabled={isProcessing}
              className="w-full h-14 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm mt-6"
            >
              {isProcessing ? (
                <span>Converting...</span>
              ) : (
                <>
                  <ArrowDown className="w-5 h-5" />
                  <span>Convert {files.length} SVG{files.length > 1 ? 's' : ''} to {format === 'image/webp' ? 'WebP' : 'PNG'}</span>
                </>
              )}
            </button>
          )}

        </div>
      </div>

      <style>{`
        .checkerboard-bg {
          background-image:
            linear-gradient(45deg, #f1f5f9 25%, transparent 25%),
            linear-gradient(-45deg, #f1f5f9 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #f1f5f9 75%),
            linear-gradient(-45deg, transparent 75%, #f1f5f9 75%);
          background-size: 20px 20px;
          background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
        }
      `}</style>

        </>
      }
      resultPanel={<></>}
      analysisTabs={<></>}
      showModeToggle={false}
    />
  );
};
