'use client';

import { useLocale } from '@/i18n/provider';
import { ProfileImage } from './profile-image';
import { identity, profileStatistics } from '@/config/portfolio';
import { Statistic } from './statistic';
import { Reveal, Stagger, StaggerItem } from './reveal';
import { EditorialHeading } from './editorial-heading';
import styles from './editorial.module.css';

export function About() {
  const {messages:m}=useLocale();
  return <section id="about" aria-labelledby="about-title" className={`${styles.section} ${styles.about}`}>
    <div className="container-shell"><EditorialHeading id="about-title">{m.about.heading}</EditorialHeading>
      <Reveal className={styles.aboutIntro}><p>{m.about.intro}</p></Reveal>
      <Stagger className={styles.aboutIdentity}>
        <div className={styles.avatar}><ProfileImage className={styles.avatarImage} /></div>
        <StaggerItem><h3>{identity.fullName} ({identity.displayName})</h3><p>{m.hero.role}</p></StaggerItem>
        <StaggerItem><p className={styles.education}>{m.about.university}</p></StaggerItem>
      </Stagger>
      <Stagger className={styles.stats}>{profileStatistics.map((stat,index) => <StaggerItem key={stat.id}><Statistic {...stat} label={m.about.stats[index]} /></StaggerItem>)}</Stagger>
    </div>
  </section>;
}
