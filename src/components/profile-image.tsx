'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import { portrait } from '@/config/portfolio';
import { useLocale } from '@/i18n/provider';

/** Already resized/compressed WebP: serve directly, independent of Sharp at runtime. */
export function ProfileImage({ className, hero = false, style }: { className?: string; hero?: boolean; style?: CSSProperties }) {
  const { messages:m } = useLocale();
  return <Image data-profile-image src={portrait.src} alt={m.common.portraitAlt} fill unoptimized
    preload={hero} sizes={hero ? '(min-width: 1024px) 420px, (min-width: 640px) 440px, 90vw' : '140px'}
    className={className} style={style} />;
}
