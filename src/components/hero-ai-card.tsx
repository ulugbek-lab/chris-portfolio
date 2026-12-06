'use client';

import { motion } from 'motion/react';
import { Mic } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useLocale } from '@/i18n/provider';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { useAssistantLauncher, type AssistantTopic } from './ask-chris/launcher';
import styles from './homepage.module.css';

export function HeroAICard() {
  const { messages: m } = useLocale();
  const reduced = useMotionPreference();
  const { open, openAssistant } = useAssistantLauncher();
  return <div className={styles.aiStrip} data-hero-ai-strip>
      {/* Decorative invitation only: actual voice activity remains in the existing assistant. */}
      <div className={styles.invitationWave} aria-hidden="true">{Array.from({ length: 27 }, (_, i) => {
        const envelope = Math.max(0, 1 - Math.abs(i - 13) / 14);
        return <span key={i} style={{ '--height': `${Math.round(3 + envelope ** 1.5 * (20 + Math.sin(i * 2.1) ** 2 * 40))}px`, '--delay': `${(i * -.075).toFixed(3)}s` } as CSSProperties} />;
      })}</div>
      <div className={styles.aiIdentification}><h2>ASK CHRIS AI</h2><p>{m.hero.ai.description}</p></div>
      <div className={styles.suggestions} aria-label={m.askChris.suggestionTitle}>{(['about', 'projects', 'experience'] as AssistantTopic[]).map(topic => <motion.button key={topic} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="ask-chris-panel" onClick={() => openAssistant(topic)} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .97 }}>{m.hero.ai.topics[topic]}</motion.button>)}</div>
      <motion.button type="button" className={styles.aiTalk} aria-haspopup="dialog" aria-expanded={open} aria-controls="ask-chris-panel" onClick={() => openAssistant()} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }}><Mic size={17} aria-hidden="true" />{m.hero.talk}</motion.button>
  </div>;
}
