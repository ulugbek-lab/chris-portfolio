'use client';

import {useLocale} from '@/i18n/provider';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { ExperienceEntry as Entry } from '@/config/portfolio';
import { formatEmploymentDate, employmentDuration } from '@/lib/experience';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { motionTokens } from '@/lib/motion';
import { TechnologyBadge } from './brand';
import { AnimatedDivider } from './editorial-heading';
import { Reveal, Stagger, StaggerItem } from './reveal';
import styles from './editorial.module.css';

type Props={entry:Entry;expanded:boolean;onToggle:()=>void;currentMonth:string};
export function ExperienceEntry({entry,expanded,onToggle,currentMonth}:Props){
  const {locale,messages:m}=useLocale();
  const copy=m.experience.content[entry.id as keyof typeof m.experience.content];
  const reduced=useMotionPreference();
  const period=`${formatEmploymentDate(entry.startDate,locale)} — ${entry.endDate?formatEmploymentDate(entry.endDate,locale):m.experience.present}`;
  const duration=employmentDuration(entry.startDate,entry.endDate,currentMonth,locale);
  return <Reveal className={styles.experienceEntry}>
    <button type="button" className={styles.experienceToggle} aria-expanded={expanded} aria-controls={`experience-panel-${entry.id}`} id={`experience-control-${entry.id}`} onClick={onToggle}>
      <span className={styles.timelineDot} aria-hidden="true"/><span className={styles.employer}><span>{entry.organization}</span><span>{copy.title}</span><small>{[entry.employmentType,entry.location,period,duration].filter(Boolean).join(' · ')}</small></span><motion.span animate={{rotate:expanded?180:0}} transition={{duration:reduced?0:motionTokens.hover}}><ChevronDown size={19} aria-hidden="true"/></motion.span>
    </button>
    <AnimatePresence initial={false}>{expanded&&<motion.div key={entry.id} id={`experience-panel-${entry.id}`} role="region" aria-labelledby={`experience-control-${entry.id}`} className={styles.experiencePanel}
      initial={reduced?false:{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={reduced?{opacity:0}:{height:0,opacity:0}} transition={{duration:reduced?0:.3,ease:motionTokens.ease}}>
      <div className={styles.experienceBody}><p>{copy.summary}</p><div className={styles.responsibilities}>{copy.responsibilities.map(group=><div key={group.title}><h4>{group.title}</h4><ul>{group.points.map(point=><li key={point}>{point}</li>)}</ul></div>)}</div>
        {entry.achievements.length>0&&<ul>{entry.achievements.map(point=><li key={point}>{point}</li>)}</ul>}
        <Stagger className={styles.badges}>{entry.technologies.map(id=><StaggerItem key={id}><TechnologyBadge id={id}/></StaggerItem>)}</Stagger>
      </div>
    </motion.div>}</AnimatePresence><AnimatedDivider/>
  </Reveal>;
}
