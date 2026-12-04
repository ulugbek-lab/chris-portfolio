'use client';

import { motion } from 'motion/react';
import { AudioLines, Globe2, Mic } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useLocale } from '@/i18n/provider';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { portrait } from '@/config/portfolio';
import { ProfileImage } from './profile-image';
import { useAssistantLauncher, type AssistantTopic } from './ask-chris/launcher';
import styles from './homepage.module.css';

export function HeroAICard() {
  const { messages: m } = useLocale();
  const reduced = useMotionPreference();
  const { open, openAssistant } = useAssistantLauncher();
  return <motion.div className={styles.visualCard} data-hero-ai-card whileHover={reduced ? undefined : { y: -3 }} transition={{ duration: .25 }}>
    <figure className={styles.portraitFrame}>
      <ProfileImage hero className={styles.portraitImage} style={{ objectPosition: portrait.objectPosition }} />
    </figure>
    <div className={styles.aiContent}>
      <div className={styles.aiHeading}><span className={styles.aiIcon}><AudioLines size={25} aria-hidden="true" /></span><div><h2>ASK CHRIS AI</h2><p>{m.hero.ai.subtitle}</p></div></div>
      {/* Decorative invitation only: actual voice activity remains in the existing assistant. */}
      <div className={styles.invitationWave} aria-hidden="true">{Array.from({ length: 27 }, (_, i) => {
        const envelope = Math.max(0, 1 - Math.abs(i - 13) / 14);
        return <span key={i} style={{ '--height': `${Math.round(3 + envelope ** 1.5 * (20 + Math.sin(i * 2.1) ** 2 * 40))}px`, '--delay': `${(i * -.075).toFixed(3)}s` } as CSSProperties} />;
      })}</div>
      <p className={styles.aiDescription}>{m.hero.ai.description}</p>
      <motion.button type="button" className={styles.aiTalk} aria-haspopup="dialog" aria-expanded={open} aria-controls="ask-chris-panel" onClick={() => openAssistant()} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}><Mic size={17} aria-hidden="true" />{m.hero.talk}</motion.button>
      <p className={styles.voiceSupport}><Globe2 size={15} aria-hidden="true" />{m.hero.ai.languages}</p>
      <div className={styles.suggestions} aria-label={m.askChris.suggestionTitle}>{(['about', 'projects', 'experience'] as AssistantTopic[]).map(topic => <motion.button key={topic} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="ask-chris-panel" onClick={() => openAssistant(topic)} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .97 }}>{m.hero.ai.topics[topic]}</motion.button>)}</div>
    </div>
  </motion.div>;
}
