'use client';
import {motion} from 'motion/react';
import {ArrowUpRight,Download,FileDown,Mail} from 'lucide-react';
import {useLocale} from '@/i18n/provider';
import {useMotionPreference} from '@/hooks/use-motion-preference';
import {identity,links,documentUrls} from '@/config/portfolio';
import {ConfiguredLink} from './configured-link';
import {Portrait} from './portrait';
import {BrandLogo} from './brand';
import {motionTokens,revealFrames} from '@/lib/motion';
import styles from './homepage.module.css';
export function Hero(){
 const {locale,messages:m}=useLocale();const reduced=useMotionPreference();const docs=documentUrls(locale);
 const entrance=(delay:number)=>({initial:{opacity:1,y:0},animate:reduced?undefined:revealFrames.slide,transition:{duration:motionTokens.entrance,delay:reduced?0:delay,ease:motionTokens.ease}});
 return <section id="home" aria-labelledby="hero-title" className={styles.hero}>
 <motion.div initial={{x:0,opacity:.5}} aria-hidden="true" className={styles.heroAtmosphere} animate={reduced?undefined:{x:[0,12,0],opacity:[.5,.75,.5]}} transition={{duration:18,repeat:Infinity,ease:'easeInOut'}}/>
 <div className={`container-shell ${styles.heroGrid}`}><div className={styles.heroCopy}>
 <motion.p {...entrance(0)} className={styles.eyebrow}>{m.hero.eyebrow}</motion.p>
 <motion.div {...entrance(.05)} className={styles.personalBrand}><p>{identity.fullName}</p><span>{identity.displayName}</span></motion.div>
 <motion.h1 {...entrance(.1)} id="hero-title" className={styles.heroTitle}><span aria-hidden="true" className={styles.quoteMark}>“</span>{m.hero.quote.map((line,index)=><span key={line} className={index===2?styles.quoteAccent:styles.quoteLine}>{line}{index<2&&' '}{index===2&&<span aria-hidden="true">”</span>}</span>)}</motion.h1>
 <motion.p {...entrance(.16)} className={styles.heroRole}>{m.hero.role}</motion.p>
 <motion.p {...entrance(.2)} className={styles.heroDescription}>{m.hero.description}</motion.p>
 <motion.div {...entrance(.25)} className={styles.heroActions}><motion.a href="#projects" className="button button-primary" whileHover={reduced?undefined:{y:-2}}>{m.common.viewProjects}<ArrowUpRight size={16} aria-hidden="true"/></motion.a><div className={styles.downloadActions}>
 <ConfiguredLink href={docs.resume} label={m.common.downloadResume} download className="button button-secondary"><Download size={16} aria-hidden="true"/>{m.common.downloadResume}</ConfiguredLink>
 <ConfiguredLink href={docs.portfolio} label={m.common.downloadPortfolio} download className="button button-secondary"><FileDown size={16} aria-hidden="true"/>{m.common.downloadPortfolio}</ConfiguredLink></div></motion.div>
 <motion.div {...entrance(.3)} className={styles.heroSocials}><ConfiguredLink href={links.github} label="GitHub" className={styles.textLink}><BrandLogo icon="github" size={16}/>GitHub</ConfiguredLink><ConfiguredLink href={links.email} label={m.common.contactEmail} className={styles.textLink}><Mail size={16} aria-hidden="true"/>{m.common.contact}</ConfiguredLink><span className={styles.heroNote}>{m.hero.note}</span></motion.div>
 </div><div className={styles.heroPortrait}><Portrait/></div></div></section>;
}
