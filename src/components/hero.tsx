'use client';
import { motion } from 'motion/react';
import { ArrowUpRight, AudioLines, Mail } from 'lucide-react';
import { useLocale } from '@/i18n/provider';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { identity, links } from '@/config/portfolio';
import { ConfiguredLink } from './configured-link';
import { HeroAICard } from './hero-ai-card';
import { BrandLogo } from './brand';
import { useAssistantLauncher } from './ask-chris/launcher';
import { motionTokens, revealFrames } from '@/lib/motion';
import styles from './homepage.module.css';

export function Hero() {
  const { messages: m, locale } = useLocale();
  const reduced = useMotionPreference();
  const { open, openAssistant } = useAssistantLauncher();
  const entrance = (delay: number) => ({ initial: false as const, animate: reduced ? undefined : revealFrames.slide, transition: { duration: motionTokens.entrance, delay: reduced ? 0 : delay, ease: motionTokens.ease } });
  return <section id="home" aria-labelledby="hero-title" className={styles.hero}>
    <div aria-hidden="true" className={styles.heroAtmosphere} />
    <div className={`container-shell ${styles.heroGrid}`}>
      <div className={styles.heroCopy}>
        <motion.p {...entrance(0)} className={styles.eyebrow}>{m.hero.eyebrow}</motion.p>
        <motion.div {...entrance(.04)} className={styles.personalBrand}><p>{identity.fullName}</p><span>{identity.displayName}</span></motion.div>
        <h1 id="hero-title" className={styles.heroTitle}>
          {locale === 'en' ? <><motion.span {...entrance(.08)} className={styles.headlineLine}>{m.hero.headline.first}</motion.span>{' '}<motion.span {...entrance(.14)} className={styles.headlineLine}>{m.hero.headline.second}{' '}<span className={styles.headlineAccent}>{m.hero.headline.accent}</span></motion.span></> : <><motion.span {...entrance(.08)} className={styles.headlineLine}><span className={styles.headlineAccent}>{m.hero.headline.accent}</span>{' '}{m.hero.headline.first}</motion.span>{' '}<motion.span {...entrance(.14)} className={styles.headlineLine}>{m.hero.headline.second}</motion.span></>}
        </h1>
        <motion.p {...entrance(.18)} className={styles.heroRole}>{m.hero.role}</motion.p>
        <motion.p {...entrance(.22)} className={styles.heroDescription}>{m.hero.description}</motion.p>
        <motion.div {...entrance(.26)} className={styles.heroActions}>
          <motion.a href="#projects" className={styles.projectsButton} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}>{m.common.viewProjects}<ArrowUpRight size={17} aria-hidden="true" /></motion.a>
          <motion.button type="button" className={styles.talkButton} aria-haspopup="dialog" aria-expanded={open} aria-controls="ask-chris-panel" onClick={() => openAssistant()} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}><AudioLines size={20} aria-hidden="true" />{m.hero.talk}</motion.button>
        </motion.div>
        <motion.div {...entrance(.3)} className={styles.heroSocials}><ConfiguredLink href={links.github} label="GitHub" className={styles.textLink}><BrandLogo icon="github" size={17} />GitHub</ConfiguredLink><ConfiguredLink href={links.email} label={m.common.contactEmail} className={styles.textLink}><Mail size={17} aria-hidden="true" />{m.common.contact}</ConfiguredLink><span className={styles.heroNote}>{m.hero.note}</span></motion.div>
      </div>
      <motion.div {...entrance(.18)} className={styles.heroVisual}><HeroAICard /></motion.div>
    </div>
    <svg className={styles.lowerWave} viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 88 C230 16 334 42 550 90 S810 134 1040 78 S1270 42 1460 74" /></svg>
  </section>;
}
