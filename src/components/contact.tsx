'use client';
import {ArrowUpRight,Download,FileDown,Mail,MapPin,Phone} from 'lucide-react';
import {identity,links,contact,documentUrls} from '@/config/portfolio';
import {useLocale} from '@/i18n/provider';
import {ConfiguredLink} from './configured-link';
import {BrandLogo} from './brand';
import {CopyKakao} from './copy-kakao';
import {Reveal,Stagger,StaggerItem} from './reveal';
import styles from './editorial.module.css';
export function Contact(){
 const {locale,messages:m}=useLocale();const docs=documentUrls(locale);
 return <section id="contact" aria-labelledby="contact-title" className={`${styles.section} ${styles.contact}`}><div className={`container-shell ${styles.contactGrid}`}>
 <Reveal><p className={styles.eyebrow}>{m.contact.eyebrow}</p><h2 id="contact-title" className={styles.contactHeadline}>{m.contact.heading[0]}<br/><span>{m.contact.heading[1]}</span></h2><p className={styles.contactInvitation}>{m.contact.invitation}</p><a className={styles.emailLink} href={links.email!}>{contact.email}<ArrowUpRight size={24} aria-hidden="true"/></a></Reveal>
 <Stagger className={styles.contactPanels}>
 <StaggerItem className={styles.contactGroup}><h3>{m.contact.direct}</h3><a href={links.email!} className={styles.contactRow}><Mail size={19} aria-hidden="true"/><span><small>{m.common.email}</small>{contact.email}</span><ArrowUpRight size={15} aria-hidden="true"/></a><a href={contact.phone.href} className={styles.contactRow}><Phone size={19} aria-hidden="true"/><span><small>{m.common.phone}</small>{contact.phone.display}</span><ArrowUpRight size={15} aria-hidden="true"/></a></StaggerItem>
 <StaggerItem className={styles.contactGroup}><h3>{m.contact.social}</h3><a href={links.github!} target="_blank" rel="noopener noreferrer" className={styles.contactRow} aria-label={`GitHub (${m.common.newTab})`}><BrandLogo icon="github" size={19}/><span>GitHub<small>ulugbek-lab</small></span><ArrowUpRight size={15} aria-hidden="true"/></a><CopyKakao/></StaggerItem>
 <StaggerItem className={styles.contactGroup}><div className={styles.contactRow}><MapPin size={19} aria-hidden="true"/><span>{m.contact.location}<small>{m.contact.timezone}</small></span></div><div className={styles.contactDocuments}><ConfiguredLink href={docs.resume} label={m.common.downloadResume} download><Download size={16} aria-hidden="true"/>{m.common.downloadResume}</ConfiguredLink><ConfiguredLink href={docs.portfolio} label={m.common.downloadPortfolio} download><FileDown size={16} aria-hidden="true"/>{m.common.downloadPortfolio}</ConfiguredLink></div></StaggerItem>
 </Stagger></div></section>;
}
export function FinalCTA(){const {messages:m}=useLocale();return <section aria-labelledby="final-cta-title" className={styles.finalSection}><div className="container-shell"><Reveal className={styles.finalCTA}><h2 id="final-cta-title">{m.contact.final[0]}<br/><span>{m.contact.final[1]}</span></h2><a href={links.email!} className="button button-primary">{m.contact.cta}<ArrowUpRight size={16} aria-hidden="true"/></a></Reveal></div></section>;}
export function Footer({year}:{year:number}){const {messages:m}=useLocale();return <footer className={styles.footer}><div className={`container-shell ${styles.footerInner}`}><p>© {year} {identity.fullName} ({identity.displayName}). {m.common.rights}</p><div><a href={links.email!}>{m.common.email}</a><a href={contact.phone.href}>{contact.phone.display}</a><a href={links.github!} target="_blank" rel="noopener noreferrer" aria-label={`GitHub (${m.common.newTab})`}>GitHub<ArrowUpRight size={13} aria-hidden="true"/></a><CopyKakao compact/><a href="#home">{m.common.back} ↑</a></div></div></footer>;}
