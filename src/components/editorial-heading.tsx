'use client';

import { motion } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { motionTokens } from '@/lib/motion';
import styles from './editorial.module.css';

export function EditorialHeading({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  const reduced = useMotionPreference();
  return <div className={`${styles.headingMask} ${className}`}><motion.h2 id={id} className={styles.displayHeading} initial={false}
    whileInView={reduced ? undefined : { y: ['30%', '0%'], opacity: [.2,1] }}
    viewport={{ once: true, amount: .1 }} transition={{ duration: .8, ease: motionTokens.ease }}>{children}</motion.h2></div>;
}

export function AnimatedDivider({ light = false }: { light?: boolean }) {
  const reduced = useMotionPreference();
  return <motion.div className={styles.divider} data-light={light} aria-hidden="true" initial={false}
    whileInView={reduced ? undefined : { scaleX: [0, 1] }} viewport={{ once: true }} transition={{ duration: .8, ease: motionTokens.ease }} />;
}
