'use client';
import {useLocale} from '@/i18n/provider';
import { projects } from '@/data/projects';
import { ProjectCard } from './ProjectCard';
import { Reveal } from './reveal';
import { AnimatedDivider } from './editorial-heading';
import styles from './projects.module.css';

export function FeaturedProjects() {
  const {messages:m}=useLocale();
  const featured=projects.filter(project => project.featured);
  return <section id="projects" aria-labelledby="projects-title" className={styles.section}>
    <Reveal className={styles.header}><div><p className={styles.eyebrow}>{m.projects.eyebrow}</p><h2 id="projects-title">{m.projects.heading[0]}<br />{m.projects.heading[1]}</h2></div><p>{m.projects.intro}</p></Reveal>
    <div className={styles.showcase}>{featured.map((project, index) => <div className={styles.projectRow} key={project.id}><ProjectCard project={project} index={index} lead={index === 0} total={featured.length} /><AnimatedDivider /></div>)}</div>
  </section>;
}
