import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus } from 'lucide-react';

export interface NumberFieldProps {
  id?: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  helpText?: string;
  helperText?: string;
  className?: string;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min = 0,
  max = 1000000,
  helpText,
  helperText,
  className = '',
}) => {
  const displayHelpText = helpText || helperText;
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const [text, setText] = useState<string>(() => (value !== undefined && !isNaN(value) ? value.toString() : '0'));
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync external changes when not focused
  useEffect(() => {
    if (!isFocused) {
      setText(value !== undefined && !isNaN(value) ? value.toString() : '0');
    }
  }, [value, isFocused]);

  const parseCleanNumber = (val: string): number => {
    const clean = val.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(clean);
    return isNaN(parsed) ? 0 : parsed;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    // Strip redundant leading zero when typing digits (e.g. "05" -> "5", "-05" -> "-5")
    // Preserves decimals like "0.", "0.0", "0.5" intact
    if (/^0[0-9]/.test(raw)) {
      raw = raw.replace(/^0+/, '') || '0';
    } else if (/^-0[0-9]/.test(raw)) {
      raw = '-' + raw.replace(/^-0+/, '');
    }
    setText(raw);
    const num = parseCleanNumber(raw);
    onChange(num);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (text.trim() === '' || text === '-') {
      const fallback = min !== undefined ? min : 0;
      setText(fallback.toString());
      onChange(fallback);
      return;
    }
    let num = parseCleanNumber(text);
    if (min !== undefined && num < min) num = min;
    if (max !== undefined && num > max) num = max;
    const finalVal = Math.round((num + Number.EPSILON) * 100) / 100;
    setText(finalVal.toString());
    onChange(finalVal);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    e.target.select();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const multiplier = e.shiftKey ? 10 : 1;
    const currentStep = (step || 1) * multiplier;

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      applyDelta(currentStep);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      applyDelta(-currentStep);
    }
  };

  const applyDelta = (delta: number) => {
    const current = parseCleanNumber(text);
    let next = current + delta;
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    const rounded = Math.round((next + Number.EPSILON) * 100) / 100;
    setText(rounded.toString());
    onChange(rounded);
  };

  return (
    <div className={`flex flex-col text-left group min-w-0 ${className}`}>
      <label
        htmlFor={inputId}
        className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--ink-2)] mb-1 truncate block"
      >
        {label}
      </label>

      <div
        className={`relative flex items-center h-11 sm:h-12 rounded-[14px] bg-white border transition-colors ${
          isFocused
            ? 'bg-white border-[#6929EC] ring-2 ring-[#6929EC]/15'
            : 'border-[#110E1B]/[0.10] hover:border-[#110E1B]/[0.25]'
        }`}
      >
        {prefix && (
          <span className="pl-3 pr-1 font-mono text-xs sm:text-sm font-semibold text-[var(--ink-3)] select-none shrink-0">
            {prefix}
          </span>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="decimal"
          enterKeyHint="next"
          value={text}
          placeholder="0"
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full h-full bg-transparent font-mono text-[16px] font-bold text-[var(--ink)] px-2 focus:outline-none tabular-nums placeholder-[var(--ink-3)] min-w-0"
          aria-label={label}
        />

        {suffix && (
          <span className="pr-3 pl-1 font-mono text-xs font-semibold text-[var(--ink-3)] select-none shrink-0">
            {suffix}
          </span>
        )}

        {/* Custom ± Steppers: Hidden on mobile touch screens to preserve 100% width, revealed on desktop hover */}
        <div className="hidden sm:flex items-center gap-0.5 pr-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
          <button
            type="button"
            tabIndex={-1}
            onClick={() => applyDelta(-(step || 1))}
            className="w-6 h-6 flex items-center justify-center rounded-[6px] bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink)] active:scale-95 transition-all cursor-pointer shadow-2xs"
            aria-label={`Decrease ${label}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => applyDelta(step || 1)}
            className="w-6 h-6 flex items-center justify-center rounded-[6px] bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink)] active:scale-95 transition-all cursor-pointer shadow-2xs"
            aria-label={`Increase ${label}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {displayHelpText && (
        <span className="font-mono text-[10px] text-[var(--ink-3)] mt-0.5 truncate block">
          {displayHelpText}
        </span>
      )}
    </div>
  );
};
