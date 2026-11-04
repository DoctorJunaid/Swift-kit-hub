import React, { useState, useEffect } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import {
  GpsrLabelData,
  DEFAULT_GPSR_DATA,
  GPSR_WARNING_PRESETS,
  generateQrDataUrl,
  generateGpsrLabelPdf,
  generateDeclarationOfConformityPdf,
} from '../../utils/gpsrEngine';
import {
  FileCheck2,
  Download,
  Printer,
  QrCode,
  ShieldCheck,
  Globe,
  Building2,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Check,
  Layers,
} from 'lucide-react';

interface EuGpsrLabelGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const EuGpsrLabelGeneratorPage: React.FC<EuGpsrLabelGeneratorPageProps> = ({
  route,
  currencySymbol = '€',
}) => {
  const [labelData, setLabelData] = useState<GpsrLabelData>(DEFAULT_GPSR_DATA);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string>('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [activePreviewTab, setActivePreviewTab] = useState<'thermal-label' | 'doc-pdf'>('thermal-label');

  // Generate QR code preview in memory
  useEffect(() => {
    if (labelData.qrCodeUrl) {
      generateQrDataUrl(labelData.qrCodeUrl).then(setQrPreviewUrl);
    } else {
      setQrPreviewUrl('');
    }
  }, [labelData.qrCodeUrl]);

  const updateField = <K extends keyof GpsrLabelData>(key: K, value: GpsrLabelData[K]) => {
    setLabelData((prev) => ({ ...prev, [key]: value }));
  };

  const handleLanguageChange = (lang: GpsrLabelData['warningLanguage']) => {
    updateField('warningLanguage', lang);
    const preset = GPSR_WARNING_PRESETS.general[lang] || GPSR_WARNING_PRESETS.general.en;
    updateField('warningText', preset);
  };

  const handleDownloadLabelPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const pdfBytes = await generateGpsrLabelPdf(labelData);
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GPSR_Safety_Label_${labelData.modelNumber || 'Product'}.pdf`;
      a.click();
    } catch (err) {
      console.error('Error generating label PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadDoCPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const pdfBytes = await generateDeclarationOfConformityPdf(labelData);
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `EU_Declaration_of_Conformity_${labelData.modelNumber || 'DoC'}.pdf`;
      a.click();
    } catch (err) {
      console.error('Error generating DoC PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const presetRow = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--card-border)] mb-6 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-2)]">
          Industry Presets:
        </span>
        <button
          type="button"
          onClick={() => {
            setLabelData((prev) => ({
              ...prev,
              productName: 'ProGlide Wireless ANC Headphones',
              brandName: 'AeroSound Pro',
              modelNumber: 'AS-H900',
              showCeMark: true,
              showUkcaMark: true,
              showWeeeMark: true,
              warningText: GPSR_WARNING_PRESETS.electronics.en,
            }));
          }}
          className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 font-bold transition-all cursor-pointer"
        >
          Consumer Electronics
        </button>
        <button
          type="button"
          onClick={() => {
            setLabelData((prev) => ({
              ...prev,
              productName: 'EcoWooden Montessori Puzzle',
              brandName: 'TinyCrafters EU',
              modelNumber: 'TC-PZ-04',
              showCeMark: true,
              showWeeeMark: false,
              ageRestriction: '0-3',
              warningText: GPSR_WARNING_PRESETS.toys.en,
            }));
          }}
          className="text-xs px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 font-bold transition-all cursor-pointer"
        >
          Toys & Choking Hazard
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          Mandatory EU Reg 2023/988 Compliant
        </span>
      </div>
    </div>
  );

  const inputsPanel = (
    <div className="space-y-4">
      {/* 1. Product Identifier */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
          <FileCheck2 className="w-3.5 h-3.5 text-amber-600" /> 1. Product Details & Traceability
        </h4>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            Product Commercial Title
          </label>
          <input
            type="text"
            value={labelData.productName}
            onChange={(e) => updateField('productName', e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Brand / Trademark
            </label>
            <input
              type="text"
              value={labelData.brandName}
              onChange={(e) => updateField('brandName', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Model / SKU Number
            </label>
            <input
              type="text"
              value={labelData.modelNumber}
              onChange={(e) => updateField('modelNumber', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Batch / LOT Number
            </label>
            <input
              type="text"
              value={labelData.batchNumber}
              onChange={(e) => updateField('batchNumber', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Origin (e.g. Made in PRC)
            </label>
            <input
              type="text"
              value={labelData.countryOfOrigin}
              onChange={(e) => updateField('countryOfOrigin', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* 2. Manufacturer Details */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-blue-600" /> 2. Manufacturer Identification
        </h4>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            Manufacturer Legal Entity Name
          </label>
          <input
            type="text"
            value={labelData.manufacturerName}
            onChange={(e) => updateField('manufacturerName', e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            Registered Physical Address
          </label>
          <input
            type="text"
            value={labelData.manufacturerAddress}
            onChange={(e) => updateField('manufacturerAddress', e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Electronic Mail (Email)
            </label>
            <input
              type="email"
              value={labelData.manufacturerEmail}
              onChange={(e) => updateField('manufacturerEmail', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              Official Website
            </label>
            <input
              type="text"
              value={labelData.manufacturerWebsite}
              onChange={(e) => updateField('manufacturerWebsite', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* 3. EU Responsible Person (Mandatory) */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-emerald-600" /> 3. EU Responsible Person (EU RP)
        </h4>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            EU Authorized Representative Name
          </label>
          <input
            type="text"
            value={labelData.euRpName}
            onChange={(e) => updateField('euRpName', e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            EU Physical Postal Address (Must be in EU/EEA)
          </label>
          <input
            type="text"
            value={labelData.euRpAddress}
            onChange={(e) => updateField('euRpAddress', e.target.value)}
            className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              EU Contact Email
            </label>
            <input
              type="email"
              value={labelData.euRpEmail}
              onChange={(e) => updateField('euRpEmail', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
              EU Phone Number
            </label>
            <input
              type="text"
              value={labelData.euRpPhone}
              onChange={(e) => updateField('euRpPhone', e.target.value)}
              className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
            />
          </div>
        </div>
      </div>

      {/* 4. Safety Warnings & Compliance Marks */}
      <div className="p-4 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <h4 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> 4. Safety Warnings & Certification Icons
        </h4>

        <div className="flex items-center gap-2">
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)]">Language:</label>
          <div className="flex gap-1">
            {(['en', 'de', 'fr', 'es', 'it'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => handleLanguageChange(l)}
                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                  labelData.warningLanguage === l ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          value={labelData.warningText}
          onChange={(e) => updateField('warningText', e.target.value)}
          className="w-full text-xs font-medium p-2.5 rounded-lg border border-slate-200 bg-slate-50"
        />

        {/* Toggle Compliance Marks */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={labelData.showCeMark}
              onChange={(e) => updateField('showCeMark', e.target.checked)}
              className="accent-amber-500"
            />
            CE Mark
          </label>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={labelData.showUkcaMark}
              onChange={(e) => updateField('showUkcaMark', e.target.checked)}
              className="accent-amber-500"
            />
            UKCA Mark
          </label>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={labelData.showWeeeMark}
              onChange={(e) => updateField('showWeeeMark', e.target.checked)}
              className="accent-amber-500"
            />
            WEEE Bin
          </label>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={labelData.showTrimanMark}
              onChange={(e) => updateField('showTrimanMark', e.target.checked)}
              className="accent-amber-500"
            />
            Triman Recycling
          </label>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={labelData.showWarningIcon}
              onChange={(e) => updateField('showWarningIcon', e.target.checked)}
              className="accent-amber-500"
            />
            Warning Icon
          </label>
        </div>

        {/* QR Code URL */}
        <div className="pt-2 border-t border-slate-100">
          <label className="text-[10px] font-bold uppercase text-[var(--ink-3)] block mb-1">
            Digital Product Passport / User Manual URL:
          </label>
          <input
            type="text"
            value={labelData.qrCodeUrl}
            onChange={(e) => updateField('qrCodeUrl', e.target.value)}
            className="w-full text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>
      </div>
    </div>
  );

  const resultPanel = (
    <div className="space-y-4">
      {/* View Switcher */}
      <div className="flex border-b border-[var(--line)] gap-2 pb-2">
        <button
          type="button"
          onClick={() => setActivePreviewTab('thermal-label')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePreviewTab === 'thermal-label'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          Thermal Safety Label (100×150mm / 4×6")
        </button>
        <button
          type="button"
          onClick={() => setActivePreviewTab('doc-pdf')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePreviewTab === 'doc-pdf'
              ? 'bg-[#111113] text-[#FFC21A]'
              : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
          }`}
        >
          EU Declaration of Conformity (DoC)
        </button>
      </div>

      {activePreviewTab === 'thermal-label' ? (
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card flex flex-col items-center">
          {/* Action Row */}
          <div className="w-full flex items-center justify-between pb-3 border-b border-[var(--line)] mb-4">
            <div>
              <span className="text-xs font-bold text-slate-900 block">Vector Thermal Printer Canvas</span>
              <span className="text-[11px] text-slate-500 font-mono">100 × 150 mm (4" × 6")</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadLabelPdf}
                disabled={isGeneratingPdf}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#FFC21A]" />
                {isGeneratingPdf ? 'Generating...' : 'Download Vector PDF'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Direct Print
              </button>
            </div>
          </div>

          {/* High-Contrast Thermal Label Canvas */}
          <div className="w-full max-w-[360px] p-5 rounded-lg bg-white border-2 border-black text-black font-sans shadow-md space-y-3 text-left">
            {/* Header */}
            <div className="border-b-2 border-black pb-2">
              <div className="font-extrabold text-sm uppercase tracking-wide">
                {labelData.productName || 'PRODUCT SAFETY LABEL'}
              </div>
              <div className="text-[11px] font-bold mt-0.5">
                Brand: {labelData.brandName} • Model: {labelData.modelNumber}
              </div>
              <div className="text-[10px] font-mono mt-0.5">
                Batch: {labelData.batchNumber} • {labelData.countryOfOrigin}
              </div>
            </div>

            {/* Manufacturer Box */}
            <div className="border-b border-black pb-2 text-[10px]">
              <div className="font-extrabold uppercase">Manufacturer / Fabricant:</div>
              <div className="font-bold">{labelData.manufacturerName}</div>
              <div>{labelData.manufacturerAddress}</div>
              <div className="font-mono">
                {labelData.manufacturerEmail} • {labelData.manufacturerWebsite}
              </div>
            </div>

            {/* EU Responsible Person */}
            <div className="border-b border-black pb-2 text-[10px]">
              <div className="font-extrabold uppercase text-slate-900">
                EU Responsible Person / Représentant UE:
              </div>
              <div className="font-bold">{labelData.euRpName}</div>
              <div>{labelData.euRpAddress}</div>
              <div className="font-mono">
                {labelData.euRpEmail} • Tel: {labelData.euRpPhone}
              </div>
            </div>

            {/* Warnings */}
            <div className="text-[9px] leading-tight pb-2 border-b border-black">
              <div className="font-extrabold uppercase mb-0.5">Safety & Warnings:</div>
              <div>{labelData.warningText}</div>
            </div>

            {/* Compliance Marks & QR Code */}
            <div className="flex items-center justify-between pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono font-extrabold text-xs">
                  {labelData.showCeMark && <span className="border border-black px-1">CE</span>}
                  {labelData.showUkcaMark && <span className="border border-black px-1">UKCA</span>}
                  {labelData.showWeeeMark && <span className="border border-black px-1">WEEE</span>}
                  {labelData.showTrimanMark && <span className="border border-black px-1">TRIMAN</span>}
                </div>
                <div className="text-[8px] font-bold uppercase tracking-wider">
                  REGULATION (EU) 2023/988
                </div>
              </div>

              {qrPreviewUrl && (
                <div className="text-center">
                  <img src={qrPreviewUrl} alt="QR Code" className="w-14 h-14 border border-black" />
                  <span className="text-[7px] font-mono block mt-0.5">Scan for DoC</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* DoC View */
        <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <div>
              <h4 className="text-sm font-bold text-slate-900">EU Declaration of Conformity</h4>
              <p className="text-xs text-slate-500">Legal self-certification under GPSR & European Directives</p>
            </div>

            <button
              type="button"
              onClick={handleDownloadDoCPdf}
              disabled={isGeneratingPdf}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#FFC21A]" />
              {isGeneratingPdf ? 'Generating...' : 'Download DoC (A4 PDF)'}
            </button>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-3 font-serif leading-relaxed">
            <div className="font-bold text-center text-sm font-sans uppercase">
              EU Declaration of Conformity (DoC)
            </div>
            <div className="text-center text-[11px] text-slate-600 font-sans">
              Pursuant to EU General Product Safety Regulation (Regulation (EU) 2023/988)
            </div>

            <div className="space-y-1.5 pt-2">
              <p><strong>1. Product:</strong> {labelData.productName} ({labelData.modelNumber})</p>
              <p><strong>2. Manufacturer:</strong> {labelData.manufacturerName}, {labelData.manufacturerAddress}</p>
              <p><strong>3. EU Authorised Representative:</strong> {labelData.euRpName}, {labelData.euRpAddress}</p>
              <p>
                <strong>4. Harmonised Standards:</strong> Complies with Regulation (EU) 2023/988, RoHS Directive 2011/65/EU, and applicable EN safety standards.
              </p>
              <p>
                <strong>5. Responsibility:</strong> This declaration is issued under the sole responsibility of the manufacturer and authorized economic operator.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={() => setLabelData(DEFAULT_GPSR_DATA)}
      showModeToggle={false}
      presetRow={presetRow}
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      analysisTabs={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
      recommendedRail={<RecommendedToolsRail />}
    />
  );
};
