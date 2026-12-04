import { projects } from '@/data/projects';
import { documents } from '@/config/documents';
import type { Locale } from '@/i18n/config';

// Model output can select IDs only; URLs always come from this allowlist.
export function assistantNavigation(locale: Locale) {
  return [
    ...projects.map(p => ({ id: p.id, label: p.title, href: `#${p.slug}-title` })),
    { id: 'experience', label: locale === 'ko' ? '경력' : 'Experience', href: '#experience' },
    { id: 'contact', label: locale === 'ko' ? '연락처' : 'Contact', href: '#contact' },
    ...(['resume', 'portfolio'] as const).flatMap(id => {
      const doc = documents[locale][id];
      return doc.url ? [{ id, label: locale === 'ko' ? (id === 'resume' ? '이력서' : '포트폴리오') : (id === 'resume' ? 'Resume' : 'Portfolio'), href: doc.url }] : [];
    }),
  ];
}
