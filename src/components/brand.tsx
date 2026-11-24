'use client';
import {useLocale} from '@/i18n/provider';
import Image from 'next/image';
import { technologyById } from '@/data/technologies';
import styles from './editorial.module.css';

export function BrandLogo({ icon, size = 24, tone = 'dark' }: { icon: string; size?: number; tone?: 'dark' | 'light' }) {
  return <Image src={`/brands/${icon}${tone === 'dark' ? '-dark' : ''}.svg`} width={size} height={size} alt="" aria-hidden="true" className={styles.brandLogo} />;
}

export function TechnologyBadge({ id, tone = 'dark', label }: { id: string; tone?: 'dark' | 'light'; label?: string }) {
  const {messages:m}=useLocale();
  const technology = technologyById(id);
  if (!technology) return null;
  return <span className={styles.brandBadge} data-tone={tone}>{technology.icon && <BrandLogo icon={technology.icon} size={17} tone={tone} />}{label ?? (id === 'rag' ? m.technologyConcepts.rag : id === 'llm' ? m.technologyConcepts.llm : technology.name)}</span>;
}
