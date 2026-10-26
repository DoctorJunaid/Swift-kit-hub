import React, { useState, useEffect, useMemo } from 'react';
import { RouteDefinition } from '../../config/routesData';
import { ToolPageTemplate } from '../tool-template/ToolPageTemplate';
import { RecommendedToolsRail } from '../tool-template/RecommendedToolsRail';
import { BentoSeoSection } from '../calculator/BentoSeoSection';
import { Clock, Copy, Check, Play, Pause, RefreshCw, Calendar, Globe, ShieldCheck, Zap } from 'lucide-react';

interface UnixTimestampPageProps {
  route: RouteDefinition;
  currencySymbol?: string;
}

export const UnixTimestampConverterPage: React.FC<UnixTimestampPageProps> = ({ route }) => {
  // Live ticking clock state
  const [currentEpoch, setCurrentEpoch] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [isClockRunning, setIsClockRunning] = useState<boolean>(true);

  // Conversion inputs
  const [timestampInput, setTimestampInput] = useState<string>(() => Math.floor(Date.now() / 1000).toString());
  const [dateInput, setDateInput] = useState<string>(() => new Date().toISOString().slice(0, 19));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Real-time ticking effect
  useEffect(() => {
    if (!isClockRunning) return;
    const interval = setInterval(() => {
      setCurrentEpoch(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isClockRunning]);

  // Decode timestamp input into representations
  const parsedTimestamp = useMemo(() => {
    const raw = timestampInput.trim();
    if (!raw || isNaN(Number(raw))) {
      return { valid: false, error: 'Invalid numeric timestamp' };
    }
    const num = Number(raw);
    // Auto-detect seconds vs milliseconds
    const isMilliseconds = raw.length >= 13;
    const dateObj = new Date(isMilliseconds ? num : num * 1000);

    if (isNaN(dateObj.getTime())) {
      return { valid: false, error: 'Out of range date value' };
    }

    return {
      valid: true,
      isMilliseconds,
      dateObj,
      utcString: dateObj.toUTCString(),
      isoString: dateObj.toISOString(),
      localString: dateObj.toString(),
      relative: getRelativeTimeString(dateObj.getTime()),
      seconds: isMilliseconds ? Math.floor(num / 1000) : num,
      milliseconds: isMilliseconds ? num : num * 1000,
    };
  }, [timestampInput]);

  // Decode human date input into timestamps
  const parsedDate = useMemo(() => {
    const dateObj = new Date(dateInput);
    if (isNaN(dateObj.getTime())) {
      return { valid: false };
    }
    const ms = dateObj.getTime();
    return {
      valid: true,
      seconds: Math.floor(ms / 1000),
      milliseconds: ms,
      utcString: dateObj.toUTCString(),
      isoString: dateObj.toISOString(),
    };
  }, [dateInput]);

  function getRelativeTimeString(targetMs: number): string {
    const diffSec = Math.floor((targetMs - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const abs = Math.abs(diffSec);

    if (abs < 60) return rtf.format(diffSec, 'second');
    if (abs < 3600) return rtf.format(Math.floor(diffSec / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.floor(diffSec / 3600), 'hour');
    if (abs < 2592000) return rtf.format(Math.floor(diffSec / 86400), 'day');
    if (abs < 31536000) return rtf.format(Math.floor(diffSec / 2592000), 'month');
    return rtf.format(Math.floor(diffSec / 31536000), 'year');
  }

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <ToolPageTemplate
      route={route}
      currencySymbol=""
      badgeText="Developer Telemetry"
      stickyHud={
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-400" />
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white tracking-wider">
                {currentEpoch}
              </span>
              <span className="text-xs text-amber-400 font-mono hidden sm:inline">Current Epoch (s)</span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block" />
            <button
              onClick={() => setIsClockRunning(!isClockRunning)}
              className="text-xs text-slate-400 hover:text-white font-mono flex items-center gap-1 hidden sm:flex"
            >
              {isClockRunning ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              {isClockRunning ? 'Pause' : 'Resume'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTimestampInput(currentEpoch.toString());
                copyToClipboard(currentEpoch.toString(), 'epoch-now');
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copiedKey === 'epoch-now' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'epoch-now' ? 'Copied' : 'Copy Now'}
            </button>
          </div>
        </div>
      }
      presetRow={
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick Timestamps:
          </span>
          <button
            onClick={() => setTimestampInput(Math.floor(Date.now() / 1000).toString())}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-slate-300 font-mono"
          >
            Right Now
          </button>
          <button
            onClick={() => setTimestampInput((Math.floor(Date.now() / 1000) + 86400).toString())}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-slate-300 font-mono"
          >
            +1 Day (86,400s)
          </button>
          <button
            onClick={() => setTimestampInput((Math.floor(Date.now() / 1000) + 604800).toString())}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-slate-300 font-mono"
          >
            +1 Week (7 Days)
          </button>
          <button
            onClick={() => setTimestampInput('2147483647')}
            className="px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-rose-300 font-mono"
          >
            Y2K38 Limit
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-6">
          {/* Section 1: Timestamp to Date */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" /> Convert Timestamp to Date
              </h2>
              <span className="text-[10px] text-slate-500 font-mono">Auto-detects Seconds/MS</span>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block font-mono">
                Enter Unix Epoch Timestamp (Seconds or Milliseconds)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={timestampInput}
                  onChange={(e) => setTimestampInput(e.target.value)}
                  placeholder="e.g. 1700000000 or 1700000000000"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
                />
                <button
                  onClick={() => setTimestampInput(Math.floor(Date.now() / 1000).toString())}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0"
                  title="Reset to current time"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Date to Timestamp */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" /> Convert Date to Timestamp
              </h2>
              <span className="text-[10px] text-slate-500 font-mono">Local / ISO Format</span>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-400 mb-1.5 block font-mono">
                Select or Edit Date Time
              </label>
              <input
                type="datetime-local"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none"
              />
            </div>

            {parsedDate.valid && (
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Seconds (s)</span>
                    <span className="font-bold text-amber-400">{parsedDate.seconds}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(parsedDate.seconds?.toString() || '', 'ds')}
                    className="p-1 hover:text-white text-slate-400"
                  >
                    {copiedKey === 'ds' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Milliseconds (ms)</span>
                    <span className="font-bold text-cyan-400">{parsedDate.milliseconds}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(parsedDate.milliseconds?.toString() || '', 'dms')}
                    className="p-1 hover:text-white text-slate-400"
                  >
                    {copiedKey === 'dms' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      }
      resultPanel={
        <div className="space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300 font-mono">
              Timestamp Decoded Matrix
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              {parsedTimestamp.valid ? (parsedTimestamp.isMilliseconds ? 'Milliseconds' : 'Seconds') : 'Error'}
            </span>
          </div>

          {parsedTimestamp.valid ? (
            <div className="space-y-3 font-mono">
              {/* Primary UTC Callout */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/30 via-slate-900 to-slate-950 border border-amber-500/20">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> UTC Time (GMT)
                  </span>
                  <button
                    onClick={() => copyToClipboard(parsedTimestamp.utcString || '', 'utc')}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === 'utc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === 'utc' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="text-lg font-bold text-white break-words">
                  {parsedTimestamp.utcString}
                </div>
                <div className="text-xs text-slate-400 mt-2">
                  Relative: <strong className="text-amber-300">{parsedTimestamp.relative}</strong>
                </div>
              </div>

              {/* ISO 8601 */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">ISO-8601 (Universal)</span>
                  <span className="text-sm text-cyan-400 font-bold break-all">
                    {parsedTimestamp.isoString}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(parsedTimestamp.isoString || '', 'iso')}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs shrink-0"
                >
                  {copiedKey === 'iso' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Local Browser Time */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Your Local System Time</span>
                  <span className="text-xs text-slate-200 font-semibold break-all">
                    {parsedTimestamp.localString}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(parsedTimestamp.localString || '', 'local')}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs shrink-0"
                >
                  {copiedKey === 'local' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Epoch Representations */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Epoch (Seconds)</span>
                    <span className="text-sm font-bold text-white">{parsedTimestamp.seconds}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(parsedTimestamp.seconds?.toString() || '', 'sec')}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    {copiedKey === 'sec' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Epoch (Milliseconds)</span>
                    <span className="text-sm font-bold text-white">{parsedTimestamp.milliseconds}</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(parsedTimestamp.milliseconds?.toString() || '', 'ms')}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    {copiedKey === 'ms' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-rose-950/20 border border-rose-500/30 text-center font-mono">
              <span className="text-sm text-rose-400 font-bold block mb-1">Invalid Timestamp</span>
              <span className="text-xs text-slate-400">Please provide a valid integer timestamp in seconds or milliseconds.</span>
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Pure client-side date engine. Computes instantly without server roundtrips.</span>
          </div>
        </div>
      }
    >
      <RecommendedToolsRail currentSlug="unix-timestamp-converter" />
      <BentoSeoSection route={route} />
    </ToolPageTemplate>
  );
};

export default UnixTimestampConverterPage;
