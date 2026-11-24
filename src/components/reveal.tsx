'use client';

import { motion } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import type { ReactNode } from 'react';
import { motionTokens, revealFrames } from '@/lib/motion';

type Props = { children: ReactNode; className?: string; delay?: number; mode?: 'slide' | 'fade' };
export function Reveal({ children, className, delay = 0, mode = 'slide' }: Props) {
  const reduced = useMotionPreference();
  return <motion.div className={className} initial={false}
    whileInView={reduced ? undefined : revealFrames[mode]}
    viewport={{ once: true, amount: .12 }}
    transition={{ duration: motionTokens.entrance, ease: motionTokens.ease, delay: reduced ? 0 : delay }}>
    {children}
  </motion.div>;
}

export function Stagger({ children, className }: Omit<Props, 'delay' | 'mode'>) {
  const reduced = useMotionPreference();
  return <motion.div className={className} initial={false} whileInView="visible" viewport={{ once: true, amount: .12 }} variants={{ visible: { transition: { staggerChildren: reduced ? 0 : motionTokens.stagger } } }}>{children}</motion.div>;
}

export function StaggerItem({ children, className }: Omit<Props, 'delay' | 'mode'>) {
  const reduced = useMotionPreference();
  return <motion.div className={className} variants={{ visible: reduced ? {} : { ...revealFrames.slide, transition: { duration: motionTokens.entrance, ease: motionTokens.ease } } }}>{children}</motion.div>;
}
