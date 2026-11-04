import React, { useState, useRef, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { KpiTile } from '../tool-template/KpiTile';
import { GuideAccordion } from '../tool-template/GuideAccordion';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Barcode,
  Printer,
  Download,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  FileText,
  Layers,
  UploadCloud,
  FileCode,
  Grid,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react';
import { renderZplToCanvas, createZplPdf, renderZplViaLabelary } from '../../utils/zplRenderer';
import {
  generateCode128Svg,
  generateAvery5160Pdf,
  generateThermalRollPdf,
  BarcodeItem,
} from '../../utils/barcodeGenerator';

const THERMAL_STUDIO_TAKEAWAYS = [
  'Zero-Driver Zebra ZPL Emulation: Preview and convert .zpl raw shipping labels to 4" x 6" 203/300 DPI PDF and PNG graphics directly in the browser.',
  'Bulk Amazon FNSKU & UPC Sheet Studio: Generate 30-up Avery 5160 label sheets or continuous thermal rolls with compliant Code 128 barcodes and condition tags.',
  '100% Client-Side Logistics: Warehouse manifests, proprietary SKUs, and tracking numbers are processed locally with 0 KB uploaded to external servers.',
];

const DEFAULT_SAMPLE_ZPL = `^XA
^PW812
^LL1218
^FO50,50^GB712,1118,4^FS
^FO80,90^A0N,45,35^FDPRIORITY SHIPPING OVERNIGHT^FS
^FO80,150^GB650,2,2^FS
^FO80,180^A0N,30,24^FDSHIP TO:^FS
^FO80,220^A0N,36,28^FDTECH FULFILLMENT CENTER^FS
^FO80,265^A0N,28,22^FD100 INDUSTRIAL LOGISTICS PKWY^FS
^FO80,305^A0N,28,22^FDSUITE 400 - DOCK 12^FS
^FO80,345^A0N,28,22^FDCHICAGO IL 60601^FS
^FO80,400^GB650,2,2^FS
^FO80,430^A0N,28,22^FDTRACKING NUMBER / BARCODE:^FS
^FO120,480^BCN,110,Y,N,N^FD1Z9999999999999999^FS
^FO80,680^GB650,2,2^FS
^FO80,720^A0N,30,24^FDSKU / FNSKU: X003B0K899^FS
^FO80,760^A0N,26,20^FDDESCRIPTION: WIRELESS NOISE CANCELING HEADPHONES^FS
^FO80,800^A0N,26,20^FDCONDITION: NEW (AMAZON FBA READY)^FS
^FO480,860^BQN,2,6^FDQA,https://swiftkithub.com^FS
^FO80,920^A0N,24,18^FDSCAN FOR DIGITAL PACKING SLIP^FS
^XZ`;

interface ThermalLabelBarcodeStudioPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const ThermalLabelBarcodeStudioPage: React.FC<ThermalLabelBarcodeStudioPageProps> = ({
  route,
  currencySymbol = '$',
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [activeTab, setActiveTab] = useState<'zpl' | 'bulk-barcodes'>('zpl');

  // ZPL Studio States
  const [zplCode, setZplCode] = useState<string>(DEFAULT_SAMPLE_ZPL);
  const [dpmm, setDpmm] = useState<8 | 12>(8); // 8 dpmm = 203 DPI, 12 dpmm = 300 DPI
  const [labelWidthInches, setLabelWidthInches] = useState<number>(4);
  const [labelHeightInches, setLabelHeightInches] = useState<number>(6);
  const [isRenderingZpl, setIsRenderingZpl] = useState<boolean>(false);

  // Bulk Barcode Studio States
  const [barcodeSymbology, setBarcodeSymbology] = useState<'code128' | 'upca' | 'qr'>('code128');
  const [sheetTemplate, setSheetTemplate] = useState<'avery-5160' | 'thermal-roll'>('avery-5160');
  const [barcodeItems, setBarcodeItems] = useState<BarcodeItem[]>([
    {
      sku: 'X003B0K899',
      title: 'Wireless Earbuds Pro - Matte Black',
      condition: 'New',
      quantity: 12,
    },
    {
      sku: 'X004C9J712',
      title: 'Silicone Magnetic Phone Grip',
      condition: 'New',
      quantity: 18,
    },
  ]);

  const zplCanvasRef = useRef<HTMLCanvasElement>(null);
  const zplFileInputRef = useRef<HTMLInputElement>(null);

  // Re-render ZPL when code, dpmm, or dimensions change
  useEffect(() => {
    if (activeTab === 'zpl' && zplCanvasRef.current) {
      renderZplPreview();
    }
  }, [zplCode, dpmm, labelWidthInches, labelHeightInches, activeTab]);

  const renderZplPreview = async () => {
    if (!zplCanvasRef.current) return;
    setIsRenderingZpl(true);
    try {
      await renderZplToCanvas(zplCanvasRef.current, zplCode, {
        dpmm,
        widthInches: labelWidthInches,
        heightInches: labelHeightInches,
      });
    } catch (err) {
      console.error('Local ZPL preview error:', err);
    } finally {
      setIsRenderingZpl(false);
    }
  };

  const handleDownloadZplPng = () => {
    if (!zplCanvasRef.current) return;
    const link = document.createElement('a');
    link.download = `thermal-label-4x6-${dpmm === 8 ? '203dpi' : '300dpi'}.png`;
    link.href = zplCanvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleDownloadZplPdf = async () => {
    if (!zplCanvasRef.current) return;
    const pdfBytes = await createZplPdf(zplCanvasRef.current);
    const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.download = `thermal-label-4x6.pdf`;
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  const handleZplFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setZplCode(content);
      }
    };
    reader.readAsText(file);
  };

  // 1-Click Sample ZPL
  const handleLoadSampleZpl = () => {
    setZplCode(DEFAULT_SAMPLE_ZPL);
  };

  // 1-Click Sample FNSKU Sheet
  const handleLoadSampleFnskuSheet = () => {
    setBarcodeItems([
      { sku: 'X003B0K899', title: 'Wireless Noise Canceling Earbuds', condition: 'New', quantity: 15 },
      { sku: 'X004D1M920', title: 'Ergonomic Memory Foam Wrist Rest', condition: 'New', quantity: 15 },
    ]);
  };

  const handleExportBarcodePdf = async () => {
    let pdfBytes: Uint8Array;
    if (sheetTemplate === 'avery-5160') {
      pdfBytes = await generateAvery5160Pdf(barcodeItems);
    } else {
      pdfBytes = await generateThermalRollPdf(barcodeItems);
    }

    const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.download = sheetTemplate === 'avery-5160' ? 'avery-5160-30up-labels.pdf' : 'thermal-roll-labels.pdf';
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  const addBarcodeRow = () => {
    setBarcodeItems((prev) => [
      ...prev,
      {
        sku: `X00${Math.floor(1000000 + Math.random() * 9000000)}`,
        title: 'New Warehouse Item',
        condition: 'New',
        quantity: 1,
      },
    ]);
  };

  const updateBarcodeRow = (index: number, field: keyof BarcodeItem, value: any) => {
    setBarcodeItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeBarcodeRow = (index: number) => {
    setBarcodeItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalLabelsCount = barcodeItems.reduce((acc, item) => acc + (item.quantity || 1), 0);

  return (
    <ToolPageTemplate
      title="Interactive Thermal Label & Barcode Batch Studio (ZPL to PDF/PNG)"
      subtitle="100% In-Browser Zebra ZPL Emulator & Amazon FNSKU 30-Up Label Generator (0 KB Uploaded to Cloud)."
      badge="Warehouse & Logistics"
      categoryName="E-Commerce & Shopify"
      categorySlug="ecommerce-shopify-calculators"
      takeaways={THERMAL_STUDIO_TAKEAWAYS}
    >
      <div className="space-y-8">
        {/* Hardware & Logistics Banner */}
        <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                Local Warehouse Sandboxing
              </div>
              <div className="text-sm font-medium text-[var(--ink)] flex items-center gap-2">
                <span>0 KB Uploaded — 100% In-Browser Emulation</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                  Zero Drivers Required
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-[var(--ink-2)]">
            <div className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-blue-500" />
              <span>Zebra & Rollo 203/300 DPI</span>
            </div>
            <div className="flex items-center gap-2">
              <Grid className="w-4 h-4 text-amber-500" />
              <span>Avery 5160 30-Up Ready</span>
            </div>
          </div>
        </div>

        {/* Tab Mode Switcher */}
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('zpl')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'zpl'
                ? 'bg-[var(--brand)] text-[var(--brand-ink)] shadow-sm'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <FileCode className="w-4 h-4" />
            ZPL Thermal Label Studio
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bulk-barcodes')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === 'bulk-barcodes'
                ? 'bg-[var(--brand)] text-[var(--brand-ink)] shadow-sm'
                : 'text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--surface-2)]'
            }`}
          >
            <Barcode className="w-4 h-4" />
            Bulk FNSKU & Barcode Sheets (30-Up)
          </button>
        </div>

        {/* TAB 1: ZPL THERMAL LABEL STUDIO */}
        {activeTab === 'zpl' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Stage: ZPL Code Editor & Controls (6 cols) */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-[var(--brand)]" />
                    ZPL Raw Code Stream
                  </h4>

                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={zplFileInputRef}
                      onChange={handleZplFileUpload}
                      accept=".zpl,.txt,.prn"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => zplFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-0)] text-xs font-semibold text-[var(--ink)] transition-all"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      Upload .ZPL
                    </button>
                    <button
                      type="button"
                      onClick={handleLoadSampleZpl}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-0)] text-xs font-semibold text-[var(--ink)] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Sample
                    </button>
                  </div>
                </div>

                <textarea
                  value={zplCode}
                  onChange={(e) => setZplCode(e.target.value)}
                  rows={14}
                  className="w-full font-mono text-xs p-3 rounded-lg border border-[var(--border)] bg-slate-950 text-emerald-400 focus:outline-none focus:ring-1 focus:ring-[var(--brand)] resize-y"
                  placeholder="Paste Zebra Programming Language code (^XA ... ^XZ) here..."
                />

                {/* Thermal Printer Settings */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--ink-2)] font-medium">Density:</span>
                    <div className="flex items-center gap-1 bg-[var(--surface-2)] p-0.5 rounded">
                      <button
                        type="button"
                        onClick={() => setDpmm(8)}
                        className={`px-2 py-0.5 rounded font-semibold ${
                          dpmm === 8 ? 'bg-white text-slate-900 shadow-sm' : 'text-[var(--ink-2)]'
                        }`}
                      >
                        203 DPI (8 dpmm)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDpmm(12)}
                        className={`px-2 py-0.5 rounded font-semibold ${
                          dpmm === 12 ? 'bg-white text-slate-900 shadow-sm' : 'text-[var(--ink-2)]'
                        }`}
                      >
                        300 DPI (12 dpmm)
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[var(--ink-2)] font-medium">Dimensions:</span>
                    <span className="font-mono font-bold text-[var(--ink)]">4" × 6" Thermal</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Stage: Interactive Thermal Label Canvas Preview (6 cols) */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[var(--ink)]">Thermal Label Preview</h4>
                  <p className="text-xs text-[var(--ink-2)]">Real-time vector rasterization</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadZplPng}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-bold shadow-sm hover:brightness-105 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PNG Graphic
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadZplPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-0)] hover:bg-[var(--surface-2)] text-[var(--ink)] text-xs font-semibold transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print PDF (4×6")
                  </button>
                </div>
              </div>

              {/* Render Canvas Container */}
              <div className="rounded-xl border border-[var(--border)] bg-slate-100 p-6 flex items-center justify-center min-h-[480px] overflow-auto shadow-inner">
                <canvas
                  ref={zplCanvasRef}
                  className="bg-white shadow-2xl rounded border border-slate-300 max-h-[520px] max-w-full object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BULK FNSKU & BARCODE SHEET STUDIO */}
        {activeTab === 'bulk-barcodes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Stage: SKU Table & Avery Template Selector (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                      <Barcode className="w-4 h-4 text-[var(--brand)]" />
                      SKU Batch Table ({totalLabelsCount} Total Labels)
                    </h4>
                    <p className="text-xs text-[var(--ink-2)]">Amazon FNSKU, UPC, EAN, or custom inventory codes</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleLoadSampleFnskuSheet}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--surface-2)] hover:bg-[var(--surface-0)] text-xs font-semibold text-[var(--ink)] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Sample FNSKU
                    </button>
                    <button
                      type="button"
                      onClick={addBarcodeRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-bold transition-all shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add SKU
                    </button>
                  </div>
                </div>

                {/* SKU Items List */}
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {barcodeItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-[var(--border)] bg-[var(--surface-0)] grid grid-cols-12 gap-3 items-center text-xs"
                    >
                      <div className="col-span-4">
                        <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-0.5">
                          Barcode / SKU
                        </label>
                        <input
                          type="text"
                          value={item.sku}
                          onChange={(e) => updateBarcodeRow(idx, 'sku', e.target.value)}
                          className="w-full font-mono font-bold p-1.5 rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                        />
                      </div>

                      <div className="col-span-5">
                        <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-0.5">
                          Product Title
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateBarcodeRow(idx, 'title', e.target.value)}
                          className="w-full p-1.5 rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] uppercase font-bold text-[var(--ink-3)] block mb-0.5">
                          Qty
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="500"
                          value={item.quantity || 1}
                          onChange={(e) => updateBarcodeRow(idx, 'quantity', parseInt(e.target.value, 10) || 1)}
                          className="w-full p-1.5 rounded border border-[var(--border)] bg-[var(--surface-1)] text-[var(--ink)] font-bold text-center focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                        />
                      </div>

                      <div className="col-span-1 flex justify-end pt-3">
                        <button
                          type="button"
                          onClick={() => removeBarcodeRow(idx)}
                          className="text-[var(--ink-3)] hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sheet Format Selector */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border)] text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--ink-2)] font-medium">Layout:</span>
                    <div className="flex items-center gap-1 bg-[var(--surface-2)] p-0.5 rounded">
                      <button
                        type="button"
                        onClick={() => setSheetTemplate('avery-5160')}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          sheetTemplate === 'avery-5160'
                            ? 'bg-white text-slate-900 shadow-sm font-bold'
                            : 'text-[var(--ink-2)]'
                        }`}
                      >
                        Avery 5160 (30-Up US Letter)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetTemplate('thermal-roll')}
                        className={`px-2.5 py-1 rounded font-semibold ${
                          sheetTemplate === 'thermal-roll'
                            ? 'bg-white text-slate-900 shadow-sm font-bold'
                            : 'text-[var(--ink-2)]'
                        }`}
                      >
                        4" × 6" Thermal Roll
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportBarcodePdf}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs shadow hover:bg-black transition-all"
                  >
                    <Printer className="w-4 h-4 text-emerald-400" />
                    Download Ready-to-Print PDF Sheet
                  </button>
                </div>
              </div>
            </div>

            {/* Right Stage: Live SVG Barcode Preview (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] space-y-3">
                <h4 className="text-sm font-bold text-[var(--ink)]">Single Label Vector Preview</h4>
                <p className="text-xs text-[var(--ink-2)]">Complies with GS1 & Amazon FBA specifications</p>

                {barcodeItems.length > 0 && (
                  <div className="bg-white p-5 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center space-y-2 text-center shadow-sm">
                    <div
                      dangerouslySetInnerHTML={{
                        __html: generateCode128Svg(barcodeItems[0].sku, { height: 50, moduleWidth: 1.8 }),
                      }}
                    />
                    <div className="text-xs font-semibold text-slate-900 max-w-[260px] truncate">
                      {barcodeItems[0].title}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500">
                      Condition: {barcodeItems[0].condition || 'New'}
                    </div>
                  </div>
                )}

                <div className="text-xs text-[var(--ink-2)] space-y-1 bg-[var(--surface-0)] p-3 rounded-lg border border-[var(--border)]">
                  <div className="flex justify-between">
                    <span>Selected Template:</span>
                    <span className="font-semibold text-[var(--ink)]">
                      {sheetTemplate === 'avery-5160' ? 'Avery 5160 (3 cols × 10 rows)' : '4×6" Continuous Roll'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Barcode Symbology:</span>
                    <span className="font-mono font-semibold text-[var(--ink)]">Code 128 Auto</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sheets Required:</span>
                    <span className="font-semibold text-emerald-600">
                      {sheetTemplate === 'avery-5160' ? Math.ceil(totalLabelsCount / 30) : totalLabelsCount} Page(s)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3 KPI Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiTile
            label="Zebra Driver Requirement"
            value="0 Installs"
            hint="Renders raw ZPL in-browser on Mac, PC, Linux"
            tone="positive"
          />
          <KpiTile
            label="Amazon FNSKU Compliance"
            value="100% Verified"
            hint="Avery 5160 standard barcode dimensions"
            tone="positive"
          />
          <KpiTile
            label="Client Data Confidentiality"
            value="0 KB Stored"
            hint="Warehouse tracking & SKUs stay local"
            tone="neutral"
          />
        </div>

        {/* Educational Guide */}
        <GuideAccordion
          items={[
            {
              title: 'What is Zebra Programming Language (ZPL) and why do sellers need to preview it?',
              content:
                'ZPL is the universal code stream used by Zebra, Rollo, and commercial thermal printers to render shipping labels. Marketplace APIs (Amazon Buy Shipping, UPS, FedEx, TikTok Shop) frequently return raw ZPL text streams instead of PDFs. Without expensive specialized desktop drivers, warehouse staff cannot view or verify the label contents before printing. SwiftKitHub parses the ZPL command tokens locally and creates crisp 203/300 DPI graphics for immediate inspection and standard PDF printing.',
            },
            {
              title: 'How do I print Amazon FNSKU barcode labels on Avery 5160 sheets?',
              content:
                'Amazon requires every FBA inventory unit to carry an FNSKU barcode (beginning with X00), title, and condition ("New"). Avery 5160 (or compatible 30-up 1" x 2.625" adhesive sheets) is the universal Amazon standard. Our Bulk Studio arranges your SKUs into 3 columns by 10 rows per letter page with precise margins, ensuring your laser or inkjet printer aligns perfectly without barcode cutoff.',
            },
            {
              title: 'Can I print directly to a 4" x 6" thermal roll printer?',
              content:
                'Yes. Simply toggle the layout to "4 x 6 Thermal Roll" or use the ZPL Studio. You can download print-ready PDFs with 288 x 432 point dimensions that fit thermal roll printers (Zebra ZD420, Rollo, Munbyn, Dymo) without scaling distortion.',
            },
          ]}
        />

        {/* Bento SEO Section */}
        <BentoSeoSection
          badge="Logistics & Warehousing"
          title="Instant Thermal Label Preview & Barcode Generation Without Expensive Software"
          subtitle="Discover how 3PL operators and Amazon FBA sellers streamline warehouse labeling."
          cards={[
            {
              title: 'Zero Driver Hassle',
              content:
                'No Zebra driver downloads or CUPS thermal print daemon configurations required. View ZPL labels on Chromebooks, Macs, and tablets.',
              tag: 'Driver-Free',
            },
            {
              title: 'Avery 5160 30-Up Standard',
              content:
                'Generates Amazon FNSKU sheets pre-aligned to standard 1" x 2.625" 30-up die-cut paper with crisp Code 128 vector bars.',
              tag: 'FBA Ready',
            },
            {
              title: '203 & 300 DPI Precision',
              content:
                'Select between 8 dpmm (203 DPI) for standard shipping rolls and 12 dpmm (300 DPI) for fine jewelry and component tags.',
              tag: 'High Resolution',
            },
            {
              title: '100% In-Browser Privacy',
              content:
                'Proprietary warehouse SKUs, tracking numbers, and customer addresses remain 100% local on your workstation.',
              tag: 'Confidential',
            },
          ]}
        />

        {/* Recommended Tools Rail */}
        <RecommendedToolsRail
          currentToolSlug="thermal-label-barcode-studio"
          toolSlugs={[
            'qr-code-generator',
            'shipping-cost-fee-calculator',
            'product-margin-calculator',
            'pdf-to-images',
            'base64-encoder-decoder',
          ]}
        />
      </div>
    </ToolPageTemplate>
  );
};
