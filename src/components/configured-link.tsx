'use client';

import { useLocale } from '@/i18n/provider';
import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { motionTokens } from '@/lib/motion';

type Props = {
  href: string | null;
  label: string;
  children: ReactNode;
  className?: string;
  download?: boolean | string;
};

export function ConfiguredLink({ href, label, children, className = '', download = false }: Props) {
  const reduced = useMotionPreference();
  const {messages:m}=useLocale();
  if (!href) {
    return <button type="button" disabled aria-label={`${label} — ${m.common.unavailable}`} title={m.common.unavailableHint} className={className}>{children}</button>;
  }
  return <motion.a tabIndex={0} href={href} aria-label={label} className={className} download={download || undefined}
    whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}
    transition={{ duration: motionTokens.hover, ease: motionTokens.ease }}>{children}</motion.a>;
}
