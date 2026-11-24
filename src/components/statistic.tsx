'use client';

import { useEffect, useRef } from 'react';
import { animate, useInView } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import styles from './editorial.module.css';

export function Statistic({ value, suffix = '', label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: .5 });
  const reduced = useMotionPreference();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reduced) { node.textContent = String(value); return; }
    node.textContent = '0';
    if (!visible) return;
    const controls = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: number => { node.textContent = String(Math.round(number)); } });
    return () => { controls.stop(); node.textContent = String(value); };
  }, [visible, reduced, value]);
  return <div className={styles.stat} data-statistic={label}><span aria-hidden="true"><span ref={ref} data-stat-number>{value}</span><span>{suffix}</span></span><p><span className="sr-only">{value}{suffix} </span>{label}</p></div>;
}
