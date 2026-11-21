import React from 'react';

interface OdometerNumberProps {
  value: string;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * GPU-composited tabular digit roller using translate3d vertical strips inside
 * overflow-hidden baseline masks so punctuation remains anchored and subpixel-stable.
 */
export const OdometerNumber: React.FC<OdometerNumberProps> = ({ value, className = '' }) => {
  const chars = Array.from(value);

  return (
    <span className={`inline-flex items-center leading-none tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      {chars.map((char, idx) => {
        const slotKey = `slot-${chars.length - 1 - idx}`;
        const digitCode = char.charCodeAt(0) - 48;
        const isDigit = digitCode >= 0 && digitCode <= 9;

        if (!isDigit) {
          return (
            <span
              key={slotKey}
              aria-hidden="true"
              className="inline-block h-[1.12em] leading-[1.12em]"
            >
              {char}
            </span>
          );
        }

        return (
          <span
            key={slotKey}
            aria-hidden="true"
            className="inline-block h-[1.12em] leading-[1.12em] overflow-hidden align-baseline"
          >
            <span
              className="sk-odometer-strip flex flex-col"
              style={{ transform: `translate3d(0, -${digitCode * 10}%, 0)` }}
            >
              {DIGITS.map((d) => (
                <span
                  key={d}
                  className="block h-[1.12em] leading-[1.12em] text-center select-none"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
