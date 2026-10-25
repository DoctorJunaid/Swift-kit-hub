import React, { useState, useRef, useCallback } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { CATEGORY_THEME } from '../../lib/tools-registry';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { AdSlot } from '../common/AdSlot';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { UploadCloud, Image as ImageIcon, X, ChevronUp, ChevronDown, SlidersHorizontal, Download } from 'lucide-react';
import jsPDF from 'jspdf';

interface ImageToPdfConverterPageProps {
  route: RouteDefinition;
}

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
}

export const ImageToPdfConverterPage: React.FC<ImageToPdfConverterPageProps> = ({ route }) => {
  const theme = CATEGORY_THEME['pdf-document'] || CATEGORY_THEME['marketing-advertising'];

  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Fit'>('A4');
  const [orientation, setOrientation] = useState<'Portrait' | 'Landscape'>('Portrait');
  const [margin, setMargin] = useState<'None' | 'Small' | 'Big'>('None');
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    return () => {
      images.forEach(img => URL.revokeObjectURL(img.previewUrl));
    };
  }, []); // Only run on unmount, note we can't reliably do it on `images` change otherwise we'd revoke URLs currently in use

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const processFiles = (files: FileList | null) => {
    if (!files) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const newImages: ImageItem[] = [];

    Array.from(files).forEach((file) => {
      if (validTypes.includes(file.type)) {
        newImages.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          previewUrl: URL.createObjectURL(file),
          name: file.name
        });
      }
    });

    setImages(prev => [...prev, ...newImages]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) {
        URL.revokeObjectURL(img.previewUrl);
      }
      return prev.filter(i => i.id !== id);
    });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === images.length - 1)) return;

    const newImages = [...images];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newImages[index];
    newImages[index] = newImages[newIndex];
    newImages[newIndex] = temp;
    setImages(newImages);
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    if (images.length === 0) return;

    setIsGenerating(true);

    try {
      // Dimensions in mm
      const A4_W = 210, A4_H = 297;
      const LETTER_W = 215.9, LETTER_H = 279.4;

      const pdf = new jsPDF({
        orientation: pageSize === 'Fit' ? 'p' : orientation === 'Portrait' ? 'p' : 'l',
        unit: 'mm',
        format: pageSize === 'A4' ? 'a4' : pageSize === 'Letter' ? 'letter' : 'a4' // Default init
      });

      for (let i = 0; i < images.length; i++) {
        const imgItem = images[i];

        // Load image to get true dimensions
        const img = new Image();
        img.src = imgItem.previewUrl;
        await new Promise((resolve) => { img.onload = resolve; });

        const imgRatio = img.width / img.height;

        let targetW = A4_W;
        let targetH = A4_H;
        let isPort = true;

        if (pageSize === 'Fit') {
           isPort = imgRatio <= 1;
           // If fit to image, create custom page size based on aspect ratio
           // Keep the max dimension at roughly A4 size for manageable PDF size
           if (isPort) {
             targetW = 210;
             targetH = 210 / imgRatio;
           } else {
             targetH = 210;
             targetW = 210 * imgRatio;
           }
        } else {
           isPort = orientation === 'Portrait';
           if (pageSize === 'A4') {
             targetW = isPort ? A4_W : A4_H;
             targetH = isPort ? A4_H : A4_W;
           } else {
             targetW = isPort ? LETTER_W : LETTER_H;
             targetH = isPort ? LETTER_H : LETTER_W;
           }
        }

        if (i > 0) {
          pdf.addPage(pageSize === 'Fit' ? [targetW, targetH] : pageSize.toLowerCase(), isPort ? 'p' : 'l');
        } else {
          // If first page and custom size, update the initial page
          if (pageSize === 'Fit' || orientation === 'Landscape') {
            pdf.deletePage(1);
            pdf.addPage(pageSize === 'Fit' ? [targetW, targetH] : pageSize.toLowerCase(), isPort ? 'p' : 'l');
          }
        }

        let marginValue = 0;
        if (margin === 'Small') marginValue = 10;
        else if (margin === 'Big') marginValue = 20;

        const availW = targetW - (marginValue * 2);
        const availH = targetH - (marginValue * 2);
        const availRatio = availW / availH;

        let renderW, renderH;

        if (imgRatio > availRatio) {
          // Image is wider than available space
          renderW = availW;
          renderH = availW / imgRatio;
        } else {
          // Image is taller than available space
          renderH = availH;
          renderW = availH * imgRatio;
        }

        // Center the image
        const x = marginValue + (availW - renderW) / 2;
        const y = marginValue + (availH - renderH) / 2;

        const imgType = imgItem.file.type === 'image/png' ? 'PNG' : imgItem.file.type === 'image/webp' ? 'WEBP' : 'JPEG';

        pdf.addImage(img, imgType, x, y, renderW, renderH);
      }

      pdf.save('SwiftKitHub_Images.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('An error occurred while generating the PDF.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <Breadcrumbs
        items={[
          { label: 'PDF & Documents', path: '/category/pdf-document-tools' },
          { label: route.targetKeyword || route.h1 },
        ]}
      />

      {/* Header section matching other tools */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-slate-900 tracking-tight leading-tight font-sans">
            {route.h1}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-500 font-light mt-2.5 max-w-3xl leading-relaxed font-sans">
            {route.subtitle}
          </p>
        </div>
        <div className="shrink-0 self-start md:mt-1">
          <a
            href="/category/pdf-document-tools"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3.5 py-2 transition-all shadow-xs"
          >
            All PDF Tools →
          </a>
        </div>
      </div>

      <div className="mb-8">
        <div
          className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          style={{ '--accent-color': theme.from } as React.CSSProperties}
        >
          <div className="flex flex-col lg:flex-row min-h-[600px] bg-[var(--surface)]">
            {/* Left side: Workspace & Preview */}
            <div className="flex-1 p-6 lg:p-8 flex flex-col relative border-b lg:border-b-0 lg:border-r border-slate-200">

              {images.length === 0 ? (
                <div
                  className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 transition-colors ${
                    isDragging ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-300 hover:border-indigo-400 bg-slate-50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="w-20 h-20 rounded-full bg-white shadow-sm flex items-center justify-center mb-6 text-indigo-500">
                    <UploadCloud className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-medium text-slate-800 mb-2">Select JPG, PNG, or WebP images</h3>
                  <p className="text-slate-500 text-center max-w-sm">
                    Drag and drop your images here, or click to browse. You can add multiple images at once.
                  </p>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInput}
                    accept="image/jpeg, image/png, image/webp"
                    multiple
                    className="hidden"
                  />

                  <div className="mt-8 flex gap-3">
                    <button
                      className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                    >
                      Select Images
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col h-full max-h-[600px]">
                   <div className="flex justify-between items-center mb-4">
                     <h3 className="font-medium text-slate-800">
                       {images.length} Image{images.length !== 1 && 's'} Selected
                     </h3>
                     <div className="flex gap-2">
                       <button
                         onClick={() => fileInputRef.current?.click()}
                         className="px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex items-center gap-2"
                       >
                         <UploadCloud className="w-4 h-4" /> Add More
                       </button>
                       <input
                         type="file"
                         ref={fileInputRef}
                         onChange={handleFileInput}
                         accept="image/jpeg, image/png, image/webp"
                         multiple
                         className="hidden"
                       />
                     </div>
                   </div>

                   <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                     {images.map((img, index) => (
                       <div key={img.id} className="flex items-center gap-4 p-3 bg-white border border-slate-200 rounded-xl group hover:border-indigo-300 hover:shadow-sm transition-all">
                         <div className="flex flex-col gap-1 text-slate-300">
                           <button
                             onClick={() => moveImage(index, 'up')}
                             disabled={index === 0}
                             className="hover:text-indigo-600 disabled:opacity-30"
                           >
                             <ChevronUp className="w-5 h-5" />
                           </button>
                           <button
                             onClick={() => moveImage(index, 'down')}
                             disabled={index === images.length - 1}
                             className="hover:text-indigo-600 disabled:opacity-30"
                           >
                             <ChevronDown className="w-5 h-5" />
                           </button>
                         </div>

                         <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200 relative">
                            <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                         </div>

                         <div className="flex-1 min-w-0">
                           <div className="font-medium text-slate-800 truncate text-sm">{img.name}</div>
                           <div className="text-xs text-slate-500 mt-1">Page {index + 1}</div>
                         </div>

                         <button
                           onClick={() => removeImage(img.id)}
                           className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                         >
                           <X className="w-5 h-5" />
                         </button>
                       </div>
                     ))}
                   </div>
                </div>
              )}

            </div>

            {/* Right side: Settings & Actions */}
            <div className="w-full lg:w-80 bg-slate-50 p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-medium text-slate-900 mb-6 flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
                  PDF Settings
                </h3>

                <div className="space-y-6">
                  {/* Page Size */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Page Size</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['A4', 'Letter', 'Fit'].map((size) => (
                        <button
                          key={size}
                          onClick={() => setPageSize(size as any)}
                          className={`py-2 text-sm font-medium rounded-lg border transition-colors ${
                            pageSize === size
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Orientation */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Orientation</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Portrait', 'Landscape'].map((ori) => (
                        <button
                          key={ori}
                          disabled={pageSize === 'Fit'}
                          onClick={() => setOrientation(ori as any)}
                          className={`py-2 text-sm font-medium rounded-lg border transition-colors ${
                            pageSize === 'Fit'
                              ? 'opacity-50 cursor-not-allowed bg-slate-100 border-slate-200 text-slate-400'
                              : orientation === ori
                                ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {ori}
                        </button>
                      ))}
                    </div>
                    {pageSize === 'Fit' && (
                      <p className="text-xs text-slate-500 mt-1">Orientation is automatic for 'Fit to Image'</p>
                    )}
                  </div>

                  {/* Margins */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Margins</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['None', 'Small', 'Big'].map((m) => (
                        <button
                          key={m}
                          onClick={() => setMargin(m as any)}
                          className={`py-2 text-sm font-medium rounded-lg border transition-colors ${
                            margin === m
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 space-y-3">
                <button
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3.5 px-4 rounded-xl shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={images.length === 0 || isGenerating}
                  onClick={generatePDF}
                >
                  {isGenerating ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                  {isGenerating ? 'Generating...' : 'Download PDF'}
                </button>
                <button
                  className="w-full text-slate-500 hover:text-slate-800 font-medium py-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  disabled={images.length === 0 || isGenerating}
                  onClick={() => {
                    images.forEach(img => URL.revokeObjectURL(img.previewUrl));
                    setImages([]);
                  }}
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AdSlot position="mid-results" />

      {route.faqs && route.faqs.length > 0 && (
        <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-medium text-slate-900 tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {route.faqs.map((faq, index) => (
              <GuideAccordion key={index} title={faq.question}>
                <p>{faq.answer}</p>
              </GuideAccordion>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
