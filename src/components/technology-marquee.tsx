'use client';

import {useLocale} from '@/i18n/provider';
import { technologies } from '@/data/technologies';
import { BrandLogo } from './brand';
import styles from './technology-marquee.module.css';

const marqueeTechnologies = technologies.filter(technology => technology.icon).slice(0, 15);

export function TechnologyMarquee() {
  const {messages:m}=useLocale();
  return <section aria-label={m.marquee.aria} className={styles.section} data-marquee>
    <div className={`container-shell ${styles.labelRow}`}><p>{m.marquee.label}</p></div>
    <div className={styles.viewport} tabIndex={0} role="group" aria-label={m.marquee.focus}>
      <div className={styles.track} data-marquee-track>
        {[0, 1].map(copy => <ul key={copy} className={styles.list} aria-hidden={copy === 1 ? true : undefined}>{marqueeTechnologies.map(({ name, icon }) => <li key={name}>{icon && <BrandLogo icon={icon} size={28} />}<span>{name}</span></li>)}</ul>)}
      </div>
    </div>
  </section>;
}
