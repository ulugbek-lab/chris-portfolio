'use client';
import {useLocale} from '@/i18n/provider';
import { Reveal, Stagger, StaggerItem } from './reveal';
import { AnimatedDivider, EditorialHeading } from './editorial-heading';
import { TechnologyBadge } from './brand';
import styles from './editorial.module.css';

const serviceTechnologies = [
  ['react','nextjs','typescript','javascript','html5','css','tailwind','mui','nodejs','nestjs','express','graphql'],
  ['nodejs','nestjs','express','python','fastapi','postgresql','mongodb','redis','docker','jwt','graphql','cloudinary','git'],
  ['python','pytorch','opencv','huggingface','transformers','sentence-transformers','qdrant','fastapi','lora','rag','llm'],
];

export function Services() {
  const {messages:m}=useLocale();
  return <section id="services" aria-labelledby="services-title" className={styles.services}>
    <div className="container-shell"><EditorialHeading id="services-title">{m.services.heading}</EditorialHeading><p className={styles.servicesIntro}>{m.services.intro}</p>
      <div className={styles.serviceRows}>{serviceTechnologies.map((technologies,index) => <div key={index} data-service={index+1}>
        <Reveal className={styles.serviceRow}><span className={styles.serviceNumber}>{String(index+1).padStart(2,'0')}</span><div><h3>{m.services.rows[index].title}</h3><p>{m.services.rows[index].description}</p><Stagger className={styles.badges}>{technologies.map(id => <StaggerItem key={id}><TechnologyBadge id={id} /></StaggerItem>)}</Stagger></div></Reveal><AnimatedDivider />
      </div>)}</div><p className={styles.lightFootnote}>{m.services.footnote}</p>
    </div>
  </section>;
}
