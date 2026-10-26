import React, { useState, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { useStickyHudScroll } from '../tool-template/useStickyHudScroll';
import {
  Key,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Calendar,
  AlertTriangle,
  Lock,
  CheckCircle2,
  FileCode,
  Layers,
  Sparkles
} from 'lucide-react';

interface JwtDecoderPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

interface DecodedToken {
  header: Record<string, any> | null;
  payload: Record<string, any> | null;
  signature: string;
  rawHeader: string;
  rawPayload: string;
  isExpired: boolean;
  expiresInText: string;
  issuedAtText: string;
  notBeforeText: string;
  algorithm: string;
  isUnsigned: boolean;
  isValidStructure: boolean;
}

const SAMPLE_JWT =
  'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN3aWZ0a2l0aHViLTIwMjYifQ.eyJzdWIiOiJ1c3JfMGExMmJjMzRkZTU2IiwibmFtZSI6IkFsZXggTW9yZ2FuIiwiZW1haWwiOiJhbGV4QHByb3ZpZGVyLmNvbSIsImFkbWluIjp0cnVlLCJyb2xlcyI6WyJtZWRpYV9idXllciIsImFkbWluIl0sImlzcyI6Imh0dHBzOi8vYXV0aC5zd2lmdGtpdGh1Yi5jb20iLCJhdWQiOiJzd2lmdGtpdGh1Yi1hcGkiLCJpYXQiOjE3OTMwNDAwMDAsImV4cCI6MTgwMDgyNDAwMCwibmJmIjoxNzkzMDQwMDAwfQ.dBjftJeZ4CVP-mB92K27z_example_signature_data_for_verification_only_in_browser';

function base64UrlDecode(str: string): string {
  try {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch (e) {
    return '';
  }
}

export const JwtDecoderPage: React.FC<JwtDecoderPageProps> = ({
  route,
  currencySymbol = '$'
}) => {
  const { isHeaderHidden } = useStickyHudScroll();
  const [tokenInput, setTokenInput] = useState<string>(SAMPLE_JWT);
  const [copiedPart, setCopiedPart] = useState<string | null>(null);

  // Decode JWT Parts in Memory
  const decoded: DecodedToken = useMemo(() => {
    const raw = tokenInput.trim();
    if (!raw) {
      return {
        header: null,
        payload: null,
        signature: '',
        rawHeader: '',
        rawPayload: '',
        isExpired: false,
        expiresInText: 'No token',
        issuedAtText: '—',
        notBeforeText: '—',
        algorithm: 'None',
        isUnsigned: false,
        isValidStructure: false
      };
    }

    const parts = raw.split('.');
    if (parts.length !== 3) {
      return {
        header: null,
        payload: null,
        signature: '',
        rawHeader: '',
        rawPayload: '',
        isExpired: false,
        expiresInText: 'Invalid token structure (expected 3 parts)',
        issuedAtText: '—',
        notBeforeText: '—',
        algorithm: 'Invalid',
        isUnsigned: false,
        isValidStructure: false
      };
    }

    const [headerB64, payloadB64, signature] = parts;
    const headerStr = base64UrlDecode(headerB64);
    const payloadStr = base64UrlDecode(payloadB64);

    let headerObj: Record<string, any> | null = null;
    let payloadObj: Record<string, any> | null = null;

    try {
      headerObj = JSON.parse(headerStr);
    } catch {}

    try {
      payloadObj = JSON.parse(payloadStr);
    } catch {}

    const nowSec = Math.floor(Date.now() / 1000);
    let isExpired = false;
    let expiresInText = 'No expiration claim';
    let issuedAtText = '—';
    let notBeforeText = '—';

    if (payloadObj && typeof payloadObj.exp === 'number') {
      const expSec = payloadObj.exp;
      const diffSec = expSec - nowSec;
      const expDate = new Date(expSec * 1000).toLocaleString();

      if (diffSec <= 0) {
        isExpired = true;
        const absMinutes = Math.floor(Math.abs(diffSec) / 60);
        expiresInText = `Expired (${expDate} • ${absMinutes}m ago)`;
      } else {
        isExpired = false;
        const diffMinutes = Math.floor(diffSec / 60);
        const hours = Math.floor(diffMinutes / 60);
        const mins = diffMinutes % 60;
        expiresInText = `Active (expires in ${hours > 0 ? `${hours}h ` : ''}${mins}m)`;
      }
    }

    if (payloadObj && typeof payloadObj.iat === 'number') {
      issuedAtText = new Date(payloadObj.iat * 1000).toLocaleString();
    }
    if (payloadObj && typeof payloadObj.nbf === 'number') {
      notBeforeText = new Date(payloadObj.nbf * 1000).toLocaleString();
    }

    const alg = headerObj?.alg || 'none';
    const isUnsigned = alg.toLowerCase() === 'none' || !signature;

    return {
      header: headerObj,
      payload: payloadObj,
      signature,
      rawHeader: headerStr,
      rawPayload: payloadStr,
      isExpired,
      expiresInText,
      issuedAtText,
      notBeforeText,
      algorithm: alg,
      isUnsigned,
      isValidStructure: Boolean(headerObj && payloadObj)
    };
  }, [tokenInput]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedPart(label);
    setTimeout(() => setCopiedPart(null), 2000);
  };

  const handleClear = () => {
    setTokenInput('');
  };

  const parts = tokenInput.trim().split('.');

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
            <Key className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--ink)]">
              Algorithm: {decoded.algorithm} •{' '}
              <span className={decoded.isExpired ? 'text-rose-500' : 'text-emerald-500'}>
                {decoded.isExpired ? 'Expired' : 'Active'}
              </span>
            </div>
            <div className="text-[11px] text-[var(--ink-3)] font-mono">
              {decoded.expiresInText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCopy(JSON.stringify(decoded.payload, null, 2), 'payload')}
            className="h-8 px-3 bg-[#FFC21A] hover:bg-[#FFB300] active:scale-[0.98] text-slate-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            {copiedPart === 'payload' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Claims</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Inputs Panel (Left)
  const inputsPanel = (
    <div className="space-y-6">
      {/* Raw JWT Token Input */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[var(--ink-3)] uppercase tracking-wider flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-500" />
            Encoded Token (Raw JWT)
          </span>
          <button
            onClick={handleClear}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
          >
            Clear
          </button>
        </div>

        <textarea
          rows={6}
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Paste JSON Web Token here (eyJhbGciOi...)..."
          className="w-full p-4 text-xs font-mono leading-relaxed rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
        />

        {/* 3-Part Color Breakdown visual bar */}
        {parts.length === 3 && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-bold text-[var(--ink-2)] uppercase tracking-wider">
              Token Structure Segments
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[var(--line)] font-mono text-[11px] break-all">
              <span className="text-rose-600 font-bold">{parts[0]}</span>
              <span className="text-slate-400">.</span>
              <span className="text-purple-600 font-bold">{parts[1]}</span>
              <span className="text-slate-400">.</span>
              <span className="text-sky-600">{parts[2]}</span>
            </div>
            <div className="flex items-center gap-4 text-[10px] text-[var(--ink-3)] font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Header
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-500" /> Payload
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-500" /> Signature
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Security Flags & Diagnostic Audit */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-4">
        <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500" />
          Security Diagnostic Audit
        </h3>

        <div className="space-y-2.5">
          <div className="p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] flex items-center justify-between text-xs">
            <span className="text-[var(--ink-2)]">Cryptographic Algorithm:</span>
            <span className="font-mono font-bold text-[var(--ink)]">{decoded.algorithm}</span>
          </div>

          {decoded.isUnsigned && (
            <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Warning: Token algorithm is &quot;none&quot; or signature is missing.</span>
            </div>
          )}

          <div className="p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] flex items-center justify-between text-xs">
            <span className="text-[var(--ink-2)]">Token Status:</span>
            <span
              className={`font-mono font-bold ${
                decoded.isExpired ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {decoded.isExpired ? 'Expired' : 'Valid / Active'}
            </span>
          </div>

          <div className="p-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] flex items-center justify-between text-xs">
            <span className="text-[var(--ink-2)]">Issued At (iat):</span>
            <span className="font-mono text-[var(--ink)]">{decoded.issuedAtText}</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Result Panel (Right)
  const resultPanel = (
    <div className="space-y-6">
      {/* Decoded Header Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1.5">
            <FileCode className="w-3.5 h-3.5 text-rose-500" />
            Decoded Header (JOSE)
          </span>
          <button
            onClick={() => handleCopy(JSON.stringify(decoded.header, null, 2), 'header')}
            className="text-xs text-[var(--ink-2)] hover:text-[var(--ink)] flex items-center gap-1 cursor-pointer"
          >
            {copiedPart === 'header' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy</span>
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[var(--line)] font-mono text-xs text-rose-700 dark:text-rose-400 overflow-x-auto max-h-48">
          {decoded.header ? JSON.stringify(decoded.header, null, 2) : '// No valid header found'}
        </pre>
      </div>

      {/* Decoded Payload Box */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <span className="text-xs font-bold text-purple-600 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-purple-500" />
            Decoded Payload (Claims)
          </span>
          <button
            onClick={() => handleCopy(JSON.stringify(decoded.payload, null, 2), 'payload')}
            className="text-xs text-purple-600 font-bold flex items-center gap-1 cursor-pointer"
          >
            {copiedPart === 'payload' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Claims</span>
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-[var(--line)] font-mono text-xs text-purple-700 dark:text-purple-300 overflow-x-auto max-h-72">
          {decoded.payload ? JSON.stringify(decoded.payload, null, 2) : '// No valid payload found'}
        </pre>
      </div>

      {/* Air-gapped Privacy Callout */}
      <div className="p-6 rounded-[24px] bg-white border border-[var(--line)] shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          100% In-Browser Privacy • Zero Server Telemetry
        </div>
        <p className="text-xs text-[var(--ink-2)] leading-relaxed">
          Unlike online JWT debuggers that send your bearer tokens, auth cookies, and private user IDs across public networks, SwiftKitHub decodes every Base64URL string entirely in your browser&apos;s local memory thread.
        </p>
        <div className="space-y-1.5 pt-1 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Air-gapped operation (works completely offline)</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Real-time claim expiration and lifetime calculations</span>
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
      onReset={handleClear}
      onShare={() => {
        navigator.clipboard?.writeText(window.location.href);
      }}
      copiedLink={false}
      showModeToggle={false}
      stickyHud={stickyHud}
      presetRow={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Quick Sample:</span>
            <button
              onClick={() => setTokenInput(SAMPLE_JWT)}
              className="px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs text-[var(--ink-2)] font-medium transition-colors cursor-pointer"
            >
              Load Sample RS256 JWT
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ink-3)] font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Client-Side In-Memory Decoding • Zero Cloud Transmission</span>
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