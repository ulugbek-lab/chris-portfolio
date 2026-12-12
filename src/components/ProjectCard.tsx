'use client';

import {useLocale} from '@/i18n/provider';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { TechnologyBadge, BrandLogo } from './brand';
import { technologyForName } from '@/data/technologies';
import type { Project } from '@/data/projects';
import { hoverImage, hoverLift, motionTokens, revealFrames } from '@/lib/motion';
import { Reveal, Stagger, StaggerItem } from './reveal';
import styles from './projects.module.css';

export function ProjectCard({ project, index = 0, lead = false, total = 5 }: { project: Project; index?: number; lead?: boolean; total?: number }) {
  const {messages:m}=useLocale();
  const copy=m.projects.content[project.id as keyof typeof m.projects.content];
  const reduced = useMotionPreference();
  return <motion.article aria-labelledby={`${project.slug}-title`} data-featured={lead || undefined} data-project={project.slug}
    className={`${styles.project} ${lead ? styles.flagship : ''} ${index % 2 ? styles.reverse : ''}`}
    initial={false} whileInView={reduced ? undefined : revealFrames.slide} viewport={{ once: true, amount: .08 }}
    transition={{ duration: motionTokens.entrance, ease: motionTokens.ease }}
    whileHover={reduced ? undefined : { ...hoverLift, borderColor: 'rgba(139,92,246,.3)' }}>
    <Reveal className={styles.visual} mode="fade">
      <motion.div className={styles.imageContainer} whileHover={reduced ? undefined : hoverImage}>
        <Image data-project-image src={project.image.src} alt={copy.imageAlt} fill
          sizes="(min-width: 1024px) 720px, (min-width: 768px) 90vw, 100vw" className={styles.screenshot} />
      </motion.div>
      <div className={styles.imageCaption}><span>{m.projects.actual}</span><span>{copy.focus}</span></div>
    </Reveal>
    <Stagger className={styles.story}>
      <StaggerItem><div className={styles.projectHeading}><span className={styles.number} aria-label={m.projects.number.replace('{number}',String(index+1)).replace('{total}',String(total))}><span>{String(index + 1).padStart(2, '0')}</span><small>/ {String(total).padStart(2, '0')}</small></span><div><p className={styles.category}>{lead ? `${m.projects.flagship} / ` : ''}{copy.category}</p><h3 id={`${project.slug}-title`}>{project.title}</h3></div></div></StaggerItem>
      {copy.summary && <StaggerItem><p className={styles.summary}>{copy.summary}</p></StaggerItem>}
      <StaggerItem><div className={styles.storyBlock}><h4>{m.projects.challenge}</h4><p>{copy.problem}</p></div></StaggerItem>
      <StaggerItem><div className={styles.storyBlock}><h4>{m.projects.solution}</h4><p>{copy.solution}</p></div></StaggerItem>
      <StaggerItem><ul className={styles.details} aria-label={`${project.title}: ${m.projects.details}`}>{copy.details.map(detail => <li key={detail}>{detail}</li>)}</ul></StaggerItem>
      <StaggerItem><ul className={styles.technologies} aria-label={`${project.title}: ${m.projects.technologies}`}>{project.technologies.map((technology, technologyIndex) => { const record=technologyForName(technology); return <motion.li key={technology} variants={{ visible: reduced ? {} : { ...revealFrames.slide, transition: { duration: motionTokens.entrance, delay: technologyIndex * .035, ease: motionTokens.ease } } }}>{record ? <TechnologyBadge id={record.id} label={technology} /> : <span className={styles.textBadge}>{technology}</span>}</motion.li>; })}</ul></StaggerItem>
      <StaggerItem><div className={styles.actions}>
        <a className="tactile tactile-secondary tactile-small" href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.title}: ${m.projects.github} (${m.common.newTab})`}><BrandLogo icon="github" size={15} tone="light" />{m.projects.github}<ArrowUpRight size={14} aria-hidden="true" /></a>
        {project.liveUrl && <a className="tactile tactile-primary tactile-small" href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.title}: ${m.projects.demo} (${m.common.newTab})`}>{m.projects.demo}<ExternalLink size={14} aria-hidden="true" /></a>}
        {project.backendUrl && <a className="tactile tactile-secondary tactile-small" href={project.backendUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.title}: ${m.projects.backend} (${m.common.newTab})`}>{m.projects.backend}<ArrowUpRight size={14} aria-hidden="true" /></a>}
      </div></StaggerItem>
    </Stagger>
  </motion.article>;
}
