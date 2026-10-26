import React, { useState, useRef, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  QrCode,
  Download,
  Copy,
  Check,
  Link,
  Wifi,
  User,
  Mail,
  MessageSquare,
  FileText,
  Palette,
  Sliders,
  Printer,
  ShieldCheck,
  Zap,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Eye,
  CheckCircle2
} from 'lucide-react';

interface QrCodeGeneratorPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export type QrDataType = 'url' | 'wifi' | 'vcard' | 'email' | 'sms' | 'text';
export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export const QrCodeGeneratorPage: React.FC<QrCodeGeneratorPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();

  // Active data type tab
  const [dataType, setDataType] = useState<QrDataType>('url');

  // Input states
  // 1. URL
  const [urlInput, setUrlInput] = useState<string>('https://swiftkithub.com');

  // 2. Wi-Fi
  const [wifiSsid, setWifiSsid] = useState<string>('Office_Guest_5G');
  const [wifiPassword, setWifiPassword] = useState<string>('HighSpeed2026!');
  const [wifiAuth, setWifiAuth] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [wifiHidden, setWifiHidden] = useState<boolean>(false);

  // 3. vCard
  const [vcardFirst, setVcardFirst] = useState<string>('Sarah');
  const [vcardLast, setVcardLast] = useState<string>('Jenkins');
  const [vcardCompany, setVcardCompany] = useState<string>('Apex Commerce Group');
  const [vcardJob, setVcardJob] = useState<string>('Growth Marketing Director');
  const [vcardPhone, setVcardPhone] = useState<string>('+1 (555) 234-5678');
  const [vcardEmail, setVcardEmail] = useState<string>('sarah.jenkins@apexcommerce.io');
  const [vcardWebsite, setVcardWebsite] = useState<string>('https://apexcommerce.io');

  // 4. Email
  const [emailRecipient, setEmailRecipient] = useState<string>('hello@swiftkithub.com');
  const [emailSubject, setEmailSubject] = useState<string>('Partnership Inquiry');
  const [emailBody, setEmailBody] = useState<string>('Hi team, I would like to learn more about your platform.');

  // 5. SMS
  const [smsPhone, setSmsPhone] = useState<string>('+1 (555) 019-2834');
  const [smsMessage, setSmsMessage] = useState<string>('VIP20: Claim your 20% discount checkout code.');

  // 6. Plain Text
  const [plainTextInput, setPlainTextInput] = useState<string>('SwiftKitHub — 100% Free, Air-Gapped Client-Side Digital Tools.');

  // Visual Customization States
  const [fgColor, setFgColor] = useState<string>('#0F172A'); // Deep Slate
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [isTransparentBg, setIsTransparentBg] = useState<boolean>(false);
  const [ecLevel, setEcLevel] = useState<ErrorCorrectionLevel>('M');
  const [quietZone, setQuietZone] = useState<number>(3); // 0 to 6 modules
  const [downloadSize, setDownloadSize] = useState<number>(1024); // 512, 1024, 2048

  // UI feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Build Encoded Payload String
  const getEncodedPayload = useCallback((): string => {
    switch (dataType) {
      case 'url':
        return urlInput.trim() || 'https://swiftkithub.com';

      case 'wifi': {
        const escapeStr = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
        const auth = wifiAuth === 'nopass' ? 'nopass' : wifiAuth;
        const pass = wifiAuth === 'nopass' ? '' : escapeStr(wifiPassword);
        return `WIFI:T:${auth};S:${escapeStr(wifiSsid)};P:${pass};H:${wifiHidden ? 'true' : 'false'};;`;
      }

      case 'vcard':
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${vcardLast.trim()};${vcardFirst.trim()};;;`,
          `FN:${vcardFirst.trim()} ${vcardLast.trim()}`,
          vcardCompany ? `ORG:${vcardCompany.trim()}` : '',
          vcardJob ? `TITLE:${vcardJob.trim()}` : '',
          vcardPhone ? `TEL;TYPE=CELL,VOICE:${vcardPhone.trim()}` : '',
          vcardEmail ? `EMAIL;TYPE=PREF,INTERNET:${vcardEmail.trim()}` : '',
          vcardWebsite ? `URL:${vcardWebsite.trim()}` : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');

      case 'email': {
        const params = new URLSearchParams();
        if (emailSubject) params.set('subject', emailSubject);
        if (emailBody) params.set('body', emailBody);
        const query = params.toString();
        return `mailto:${emailRecipient.trim()}${query ? `?${query}` : ''}`;
      }

      case 'sms':
        return `SMSTO:${smsPhone.trim()}:${smsMessage}`;

      case 'text':
      default:
        return plainTextInput.trim() || 'SwiftKitHub';
    }
  }, [
    dataType,
    urlInput,
    wifiSsid,
    wifiPassword,
    wifiAuth,
    wifiHidden,
    vcardFirst,
    vcardLast,
    vcardCompany,
    vcardJob,
    vcardPhone,
    vcardEmail,
    vcardWebsite,
    emailRecipient,
    emailSubject,
    emailBody,
    smsPhone,
    smsMessage,
    plainTextInput
  ]);

  // Render QR Code onto Canvas
  const renderQrCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsGenerating(true);
      const payload = getEncodedPayload();

      await QRCode.toCanvas(canvas, payload, {
        errorCorrectionLevel: ecLevel,
        margin: quietZone,
        color: {
          dark: fgColor,
          light: isTransparentBg ? '#00000000' : bgColor
        },
        width: 440
      });
    } catch (err) {
      console.error('QR code rendering failed', err);
    } finally {
      setIsGenerating(false);
    }
  }, [getEncodedPayload, ecLevel, quietZone, fgColor, bgColor, isTransparentBg]);

  useEffect(() => {
    renderQrCanvas();
  }, [renderQrCanvas]);

  // Download High-Resolution PNG
  const handleDownloadPng = async () => {
    try {
      const payload = getEncodedPayload();
      const dataUrl = await QRCode.toDataURL(payload, {
        errorCorrectionLevel: ecLevel,
        margin: quietZone,
        color: {
          dark: fgColor,
          light: isTransparentBg ? '#00000000' : bgColor
        },
        width: downloadSize
      });

      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `qrcode-${dataType}-${downloadSize}px.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to export PNG', err);
    }
  };

  // Download Vector SVG
  const handleDownloadSvg = async () => {
    try {
      const payload = getEncodedPayload();
      const svgString = await QRCode.toString(payload, {
        type: 'svg',
        errorCorrectionLevel: ecLevel,
        margin: quietZone,
        color: {
          dark: fgColor,
          light: isTransparentBg ? '#00000000' : bgColor
        }
      });

      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${dataType}-vector.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export SVG', err);
    }
  };

  // Copy Image to OS Clipboard
  const handleCopyImageToClipboard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        if (navigator.clipboard && (window as any).ClipboardItem) {
          await navigator.clipboard.write([
            new (window as any).ClipboardItem({ 'image/png': blob })
          ]);
          setCopiedImage(true);
          setTimeout(() => setCopiedImage(false), 2000);
        } else {
          alert('Clipboard image copy not supported in this browser. Please download PNG.');
        }
      });
    } catch (err) {
      console.error('Clipboard copy error', err);
    }
  };

  // Print Styled QR Card
  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print QR Code — SwiftKitHub</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 90vh; margin: 0; padding: 24px; text-align: center; color: #0f172a; }
            .card { border: 2px solid #e2e8f0; border-radius: 20px; padding: 36px; max-width: 420px; width: 100%; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
            img { width: 280px; height: 280px; margin-bottom: 20px; }
            h2 { font-size: 20px; margin: 0 0 8px 0; font-weight: 700; }
            p { font-size: 13px; color: #64748b; margin: 0 0 16px 0; word-break: break-all; }
            .badge { display: inline-block; font-size: 11px; font-weight: 600; background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; padding: 4px 12px; border-radius: 9999px; }
            @media print { body { padding: 0; } .card { border: none; box-shadow: none; } }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>Scan with Camera</h2>
            <p>${dataType.toUpperCase()}: ${getEncodedPayload().substring(0, 60)}${getEncodedPayload().length > 60 ? '...' : ''}</p>
            <img src="${dataUrl}" alt="QR Code" />
            <br />
            <span class="badge">Permanent Static QR • No Expiration</span>
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleReset = () => {
    setUrlInput('https://swiftkithub.com');
    setFgColor('#0F172A');
    setBgColor('#FFFFFF');
    setIsTransparentBg(false);
    setEcLevel('M');
    setQuietZone(3);
    setDownloadSize(1024);
  };

  // Sticky HUD
  const stickyHud = (
    <div
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        isHeaderHidden ? '-translate-y-full' : 'translate-y-0'
      } bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[var(--line)] shadow-sm`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {dataType.toUpperCase()} QR Code Studio
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              Static &amp; Permanent • {ecLevel} Error Correction
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPng}
            className="h-8 px-3.5 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Inputs Panel (Left)
  const inputsPanel = (
    <div className="space-y-6">
      {/* Step 1: Content Type Selector */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <QrCode className="w-4 h-4 text-amber-500" />
          1. Choose QR Code Type
        </h2>

        {/* Data Type Grid Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {[
            { id: 'url', label: 'URL / Link', icon: Link },
            { id: 'wifi', label: 'Wi-Fi Access', icon: Wifi },
            { id: 'vcard', label: 'Contact Card', icon: User },
            { id: 'email', label: 'Email', icon: Mail },
            { id: 'sms', label: 'SMS Message', icon: MessageSquare },
            { id: 'text', label: 'Plain Text', icon: FileText }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = dataType === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setDataType(item.id as QrDataType)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer text-center ${
                  isActive
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-slate-900 dark:text-amber-300 font-bold ring-1 ring-amber-500/30'
                    : 'border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink-2)]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
                <span className="text-[11px] leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Content Form */}
        <div className="pt-2">
          {dataType === 'url' && (
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider">
                Destination Website URL
              </label>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/promo"
                className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <p className="text-[11px] text-[var(--ink-3)]">
                Direct link without middlemen or redirection lag. Opens automatically on camera scan.
              </p>
            </div>
          )}

          {dataType === 'wifi' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Network Name (SSID)
                </label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="MyHome_WiFi_5G"
                  className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Wi-Fi Password
                </label>
                <input
                  type="text"
                  value={wifiPassword}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="SecretPass123"
                  className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Security Encryption
                  </label>
                  <select
                    value={wifiAuth}
                    onChange={(e) => setWifiAuth(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="WPA">WPA / WPA2 / WPA3 (Standard)</option>
                    <option value="WEP">WEP (Legacy)</option>
                    <option value="nopass">None (Open Network)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="wifiHidden"
                    checked={wifiHidden}
                    onChange={(e) => setWifiHidden(e.target.checked)}
                    className="rounded border-[var(--line)] text-amber-500 focus:ring-amber-500"
                  />
                  <label htmlFor="wifiHidden" className="text-xs text-[var(--ink-2)] cursor-pointer">
                    Hidden SSID Network
                  </label>
                </div>
              </div>
            </div>
          )}

          {dataType === 'vcard' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={vcardFirst}
                    onChange={(e) => setVcardFirst(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={vcardLast}
                    onChange={(e) => setVcardLast(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={vcardCompany}
                    onChange={(e) => setVcardCompany(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={vcardJob}
                    onChange={(e) => setVcardJob(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Mobile Phone
                  </label>
                  <input
                    type="tel"
                    value={vcardPhone}
                    onChange={(e) => setVcardPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={vcardEmail}
                    onChange={(e) => setVcardEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  value={vcardWebsite}
                  onChange={(e) => setVcardWebsite(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          )}

          {dataType === 'email' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Recipient Email
                </label>
                <input
                  type="email"
                  value={emailRecipient}
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Pre-filled Message Body
                </label>
                <textarea
                  rows={2}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          )}

          {dataType === 'sms' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-1">
                  Pre-filled SMS Text
                </label>
                <textarea
                  rows={2}
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          )}

          {dataType === 'text' && (
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider">
                Raw Text Content
              </label>
              <textarea
                rows={3}
                value={plainTextInput}
                onChange={(e) => setPlainTextInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:ring-2 focus:ring-amber-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Styling & Brand Color Palette */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Palette className="w-4 h-4 text-amber-500" />
          2. Colors &amp; Appearance
        </h2>

        {/* Foreground Swatches */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[var(--ink-2)] font-medium">Foreground QR Color</span>
            <span className="font-mono text-[11px] text-[var(--ink-3)]">{fgColor}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { color: '#0F172A', label: 'Slate' },
              { color: '#000000', label: 'Black' },
              { color: '#1E40AF', label: 'Navy' },
              { color: '#059669', label: 'Emerald' },
              { color: '#DC2626', label: 'Red' },
              { color: '#D97706', label: 'Amber' },
              { color: '#7C3AED', label: 'Purple' }
            ].map((swatch) => (
              <button
                key={swatch.color}
                onClick={() => setFgColor(swatch.color)}
                style={{ backgroundColor: swatch.color }}
                className={`w-7 h-7 rounded-full border border-black/10 shadow-xs cursor-pointer transition-transform ${
                  fgColor.toLowerCase() === swatch.color.toLowerCase() ? 'scale-110 ring-2 ring-amber-500 ring-offset-2' : ''
                }`}
                title={swatch.label}
              />
            ))}
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-8 h-8 rounded-lg border-0 cursor-pointer p-0 bg-transparent"
              title="Custom Hex Picker"
            />
          </div>
        </div>

        {/* Background Swatches */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[var(--ink-2)] font-medium">Background Color</span>
            <span className="font-mono text-[11px] text-[var(--ink-3)]">
              {isTransparentBg ? 'Transparent (PNG/SVG)' : bgColor}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              {[
                { color: '#FFFFFF', label: 'White' },
                { color: '#F8FAFC', label: 'Soft Slate' },
                { color: '#FEF3C7', label: 'Light Amber' }
              ].map((swatch) => (
                <button
                  key={swatch.color}
                  onClick={() => {
                    setIsTransparentBg(false);
                    setBgColor(swatch.color);
                  }}
                  style={{ backgroundColor: swatch.color }}
                  className={`w-7 h-7 rounded-full border border-slate-300 shadow-xs cursor-pointer transition-transform ${
                    !isTransparentBg && bgColor.toLowerCase() === swatch.color.toLowerCase()
                      ? 'scale-110 ring-2 ring-amber-500 ring-offset-2'
                      : ''
                  }`}
                  title={swatch.label}
                />
              ))}
              <input
                type="color"
                disabled={isTransparentBg}
                value={bgColor}
                onChange={(e) => {
                  setIsTransparentBg(false);
                  setBgColor(e.target.value);
                }}
                className={`w-8 h-8 rounded-lg border-0 cursor-pointer p-0 bg-transparent ${
                  isTransparentBg ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--ink-2)] cursor-pointer pl-2 border-l border-[var(--line)]">
              <input
                type="checkbox"
                checked={isTransparentBg}
                onChange={(e) => setIsTransparentBg(e.target.checked)}
                className="rounded border-[var(--line)] text-amber-500 focus:ring-amber-500"
              />
              <span className="font-medium">Transparent Background</span>
            </label>
          </div>
        </div>
      </div>

      {/* Step 3: Error Correction & Sizing Parameters */}
      <div className="p-5 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          3. Print &amp; Precision Parameters
        </h2>

        {/* Error Correction Selection */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider mb-2">
            Error Correction Fault Tolerance
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { level: 'L', label: 'Low (~7%)', desc: 'Smallest Dots' },
              { level: 'M', label: 'Medium (~15%)', desc: 'Standard Web' },
              { level: 'Q', label: 'Quartile (~25%)', desc: 'Print Flyers' },
              { level: 'H', label: 'High (~30%)', desc: 'Max Resilience' }
            ].map((item) => (
              <button
                key={item.level}
                onClick={() => setEcLevel(item.level as ErrorCorrectionLevel)}
                className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  ecLevel === item.level
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-slate-900 font-bold ring-1 ring-amber-500/30'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-2)]'
                }`}
              >
                <div className="text-xs font-bold">{item.level}</div>
                <div className="text-[10px] text-[var(--ink-3)] leading-tight mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Margin Quiet Zone */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[var(--ink-2)] font-medium">Quiet Zone (Margin)</span>
            <span className="font-mono text-[var(--ink)] font-bold">{quietZone} modules</span>
          </div>
          <input
            type="range"
            min="0"
            max="6"
            value={quietZone}
            onChange={(e) => setQuietZone(parseInt(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );

  // Result Panel (Right)
  const resultPanel = (
    <div className="space-y-6">
      {/* Live Preview Card */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4 text-center">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 text-left">
          <div>
            <span className="text-sm font-bold text-[var(--ink)]">Live Matrix Preview</span>
            <div className="text-[11px] text-[var(--ink-3)]">
              Camera-ready • Scans in &lt;100ms
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
            Permanent Static
          </span>
        </div>

        {/* Canvas Display */}
        <div className="relative p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 overflow-hidden">
          <canvas
            ref={canvasRef}
            className="max-w-[280px] w-full h-auto aspect-square rounded-xl shadow-md transition-all"
          />
        </div>

        {/* Resolution selector */}
        <div className="flex items-center justify-center gap-3 pt-1 text-xs">
          <span className="text-[var(--ink-3)] font-medium">Export Resolution:</span>
          <div className="inline-flex rounded-lg p-1 bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold">
            {[512, 1024, 2048].map((size) => (
              <button
                key={size}
                onClick={() => setDownloadSize(size)}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  downloadSize === size
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {size}px
              </button>
            ))}
          </div>
        </div>

        {/* Primary Download Buttons */}
        <div className="space-y-2.5 pt-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDownloadPng}
              className="h-11 rounded-xl bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.99] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>

            <button
              onClick={handleDownloadSvg}
              className="h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--ink)] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-600" />
              <span>Vector SVG</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleCopyImageToClipboard}
              className="h-10 rounded-xl border border-[var(--line)] bg-white hover:bg-slate-50 text-[var(--ink-2)] font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedImage ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedImage ? 'Copied to Clipboard!' : 'Copy to Clipboard'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="h-10 rounded-xl border border-[var(--line)] bg-white hover:bg-slate-50 text-[var(--ink-2)] font-medium text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print Table Card</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guaranteed Permanent Notice */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Permanent Static QR — Zero Expiration Guaranteed
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Unlike predatory QR services that route scans through third-party redirect links and shut down your codes after 14 days demanding monthly subscriptions, SwiftKitHub encodes your data directly into the raw 2D barcode matrix.
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Never expires — works forever on print &amp; packaging</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Direct camera scan — zero intermediate redirect latency</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% private in-browser generation — zero logging</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      route={route}
      mode="unit-order"
      onModeChange={() => {}}
      onReset={handleReset}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Active Payload:</span>
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg font-mono">
              {dataType.toUpperCase()} Mode ({ecLevel} ECC)
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Static Barcode • Never Expires • No Cloud Tracking</span>
          </div>
        </div>
      }
      inputsPanel={inputsPanel}
      resultPanel={resultPanel}
      recommendedRail={<RecommendedToolsRail currentSlug={route.slug} />}
      seoContent={<BentoSeoSection route={route} currencySymbol={currencySymbol} />}
    />
  );
};
