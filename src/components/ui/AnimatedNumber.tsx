import { useEffect, useRef, useState } from 'react';

/** Counts up the first number inside a string like "₹46.2 Cr" or "2,480". Falls back to plain text. */
export function AnimatedNumber({ value, duration = 900 }: { value: string | number; duration?: number }) {
  const text = String(value);
  const match = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [progress, setProgress] = useState(reduce || !match ? 1 : 0);
  const done = useRef(false);

  useEffect(() => {
    if (!match || reduce) {
      setProgress(1);
      return;
    }
    done.current = false;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!match || progress >= 1) return <>{text}</>;
  const [, prefix, num, suffix] = match;
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  const target = parseFloat(num.replace(/,/g, ''));
  const current = (target * progress).toFixed(decimals);
  const shown = num.includes(',') ? Number(current).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : current;
  return <>{prefix}{shown}{suffix}</>;
}
