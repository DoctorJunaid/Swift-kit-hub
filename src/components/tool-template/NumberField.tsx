import React, { useState, useEffect, useRef } from 'react';
import { Plus, Minus } from 'lucide-react';

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  helpText?: string;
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
  className = '',
}) => {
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
    // Forgiving parsing: strip commas, currency symbols, percent signs, and spaces
    const clean = val.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(clean);
    return isNaN(parsed) ? 0 : parsed;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);
    const num = parseCleanNumber(raw);
    onChange(num);
  };

  const handleBlur = () => {
    setIsFocused(false);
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
    <div className={`flex flex-col text-left group ${className}`}>
      <label htmlFor={id} className="text-[12px] sm:text-[12.5px] font-semibold text-[var(--ink)] mb-1 truncate block">
        {label}
      </label>

      <div
        className={`relative flex items-center h-12 sm:h-11 rounded-[12px] bg-[var(--surface)] border transition-all ${
          isFocused
            ? 'border-[var(--brand)] ring-2 ring-[var(--brand)]/20 shadow-xs'
            : 'border-[var(--line-strong)] hover:border-[var(--ink-2)]'
        }`}
      >
        {prefix && (
          <span className="pl-3 pr-1 text-sm font-mono font-medium text-[var(--ink-3)] select-none">
            {prefix}
          </span>
        )}

        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          enterKeyHint="next"
          value={text}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full h-full bg-transparent font-mono text-[16px] font-medium text-[var(--ink)] px-2.5 focus:outline-none tabular-nums placeholder-[var(--ink-3)]"
          aria-label={label}
        />

        {suffix && (
          <span className="pr-3 pl-1 text-xs font-mono font-semibold text-[var(--ink-3)] select-none">
            {suffix}
          </span>
        )}

        {/* Custom ± Steppers (Revealed on hover/focus, 32px touch target) */}
        <div className="flex items-center gap-0.5 pr-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            tabIndex={-1}
            onClick={() => applyDelta(-(step || 1))}
            className="w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center rounded-[6px] bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--line-strong)] active:scale-95 transition-all cursor-pointer"
            aria-label={`Decrease ${label}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={() => applyDelta(step || 1)}
            className="w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center rounded-[6px] bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--line-strong)] active:scale-95 transition-all cursor-pointer"
            aria-label={`Increase ${label}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {helpText && (
        <span className="text-[11px] text-[var(--ink-3)] mt-0.5 truncate block">
          {helpText}
        </span>
      )}
    </div>
  );
};
