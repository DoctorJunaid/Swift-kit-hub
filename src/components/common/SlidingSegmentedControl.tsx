import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface GridSegmentedProps<T extends string> {
  layout: 'grid';
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  cols: number;
  mobileCols?: number;
  className?: string;
  pillClassName?: string;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
  buttonClassName?: string;
}

interface PillsSegmentedProps<T extends string> {
  layout: 'pills';
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  pillClassName?: string;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
  buttonClassName?: string;
}

type SlidingSegmentedControlProps<T extends string> = GridSegmentedProps<T> | PillsSegmentedProps<T>;

/**
 * GPU-composited sliding pill switcher animating strictly via translate3d().
 */
export function SlidingSegmentedControl<T extends string>(props: SlidingSegmentedControlProps<T>) {
  if (props.layout === 'grid') {
    return <GridSlidingControl {...props} />;
  }
  return <PillsSlidingControl {...props} />;
}

function GridSlidingControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  cols,
  mobileCols,
  className = '',
  pillClassName = '',
  activeTextClassName = '',
  inactiveTextClassName = '',
  buttonClassName = '',
}: GridSegmentedProps<T>) {
  const [isSmUp, setIsSmUp] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !mobileCols) return;
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsSmUp(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [mobileCols]);

  const effectiveCols = mobileCols && !isSmUp ? mobileCols : cols;
  const rows = Math.max(1, Math.ceil(options.length / effectiveCols));
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const colIdx = activeIdx % effectiveCols;
  const rowIdx = Math.floor(activeIdx / effectiveCols);

  const gridTemplateCols = `repeat(${effectiveCols}, minmax(0, 1fr))`;

  return (
    <div className={className} role="group" aria-label={ariaLabel}>
      <div className="relative grid" style={{ gridTemplateColumns: gridTemplateCols }}>
        <div
          aria-hidden="true"
          className={`sk-sliding-pill pointer-events-none absolute top-0 left-0 ${pillClassName}`}
          style={{
            width: `${100 / effectiveCols}%`,
            height: `${100 / rows}%`,
            transform: `translate3d(${colIdx * 100}%, ${rowIdx * 100}%, 0)`,
          }}
        />
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={selected}
              className={`relative z-10 transition-colors duration-200 cursor-pointer ${buttonClassName} ${
                selected ? activeTextClassName : inactiveTextClassName
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PillsSlidingControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  pillClassName = '',
  activeTextClassName = '',
  inactiveTextClassName = '',
  buttonClassName = '',
}: PillsSegmentedProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasured = useRef(false);
  const [pillRect, setPillRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    animate: boolean;
  }>({ x: 0, y: 0, w: 0, h: 0, animate: false });

  const measure = (animate: boolean) => {
    const activeBtn = btnRefs.current[value];
    if (!activeBtn) return;
    setPillRect({
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      w: activeBtn.offsetWidth,
      h: activeBtn.offsetHeight,
      animate,
    });
  };

  useLayoutEffect(() => {
    const shouldAnimate = hasMeasured.current;
    measure(shouldAnimate);
    hasMeasured.current = true;
  }, [value, options]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(el);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div ref={containerRef} className={`relative ${className}`} role="group" aria-label={ariaLabel}>
      {pillRect.w > 0 && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 ${
            pillRect.animate ? 'sk-sliding-pill' : ''
          } ${pillClassName}`}
          style={{
            width: `${pillRect.w}px`,
            height: `${pillRect.h}px`,
            transform: `translate3d(${pillRect.x}px, ${pillRect.y}px, 0)`,
          }}
        />
      )}
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(node) => {
              btnRefs.current[opt.value] = node;
            }}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={selected}
            className={`relative z-10 transition-colors duration-200 cursor-pointer ${buttonClassName} ${
              selected ? activeTextClassName : inactiveTextClassName
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
