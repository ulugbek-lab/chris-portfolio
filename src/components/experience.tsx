'use client';

import {useLocale} from '@/i18n/provider';
import { useState } from 'react';
import { background } from '@/config/portfolio';
import { EditorialHeading } from './editorial-heading';
import { ExperienceEntry } from './experience-entry';
import styles from './editorial.module.css';

export function Experience({currentMonth}:{currentMonth:string}){
  const {messages:m}=useLocale();
  const [open,setOpen]=useState<string|null>(background.experience[0]?.id??null);
  return <section id="experience" aria-labelledby="experience-title" className={`${styles.section} ${styles.experience}`}>
    <div className="container-shell"><p className={styles.eyebrow}>{m.experience.eyebrow}</p><EditorialHeading id="experience-title">{m.experience.heading[0]}<br/>{m.experience.heading[1]}</EditorialHeading>
      <div className={styles.experienceList}>{background.experience.map(entry=><ExperienceEntry key={entry.id} entry={entry} expanded={open===entry.id} onToggle={()=>setOpen(open===entry.id?null:entry.id)} currentMonth={currentMonth}/>)}</div>
    </div>
  </section>;
}
