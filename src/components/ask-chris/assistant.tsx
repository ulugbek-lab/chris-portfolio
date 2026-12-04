'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AudioLines, ArrowUpRight, Mic, MicOff, PhoneOff, X, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/i18n/provider';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { assistantNavigation } from '@/lib/ask-chris/navigation';
import type { PortfolioVoice, VoiceState } from '@/lib/ask-chris/voice';
import { useAssistantLauncher } from './launcher';
import { Challenge } from './challenge';
import styles from './assistant.module.css';

type Transcript = { role: 'user' | 'assistant'; text: string; finished: boolean };
export function AskChrisAssistant() {
  const { locale, messages } = useLocale();
  const m = messages.askChris;
  const reduced = useMotionPreference();
  const { open, topic, openAssistant, dismissAssistant } = useAssistantLauncher();
  const [state, setState] = useState<VoiceState>('idle');
  const [heroVisible, setHeroVisible] = useState(true);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');
  const [level, setLevel] = useState(0);
  const [transcript, setTranscript] = useState<Transcript[]>([]);
  const [offered, setOffered] = useState<string[]>([]);
  const [challenge, setChallenge] = useState('');
  const [challengeKey, setChallengeKey] = useState(0);
  const voice = useRef<PortfolioVoice | null>(null);
  const run = useRef(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const active = ['connecting', 'listening', 'thinking', 'speaking', 'muted'].includes(state);
  const stop = useCallback(() => { run.current++; voice.current?.stop(); voice.current = null; setMuted(false); }, []);
  const close = useCallback(() => { stop(); dismissAssistant(); setTranscript([]); setOffered([]); }, [stop, dismissAssistant]);
  useEffect(() => () => { run.current++; voice.current?.stop(); }, []);
  useEffect(() => {
    const hero = document.getElementById('home');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') stop(); };
    window.addEventListener('pagehide', stop); document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('pagehide', stop); document.removeEventListener('visibilitychange', hide); };
  }, [stop]);
  useEffect(() => { if (open) closeButton.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); close(); } };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open, close]);
  const onToken = useCallback((token: string) => setChallenge(token), []);
  async function start() {
    stop(); setError(''); setTranscript([]); setOffered([]); setMuted(false); setState('connecting');
    const current = ++run.current;
    try {
      const { PortfolioVoice } = await import('@/lib/ask-chris/voice');
      if (current !== run.current) return;
      const session = new PortfolioVoice({
        state: value => { setState(value); if (value === 'disconnected' || value === 'error') { setMuted(false); setChallenge(''); setChallengeKey(key => key + 1); } },
        error: code => setError(code in m.errors ? code : 'CONNECTION'),
        level: setLevel,
        transcript: (role, text, finished) => setTranscript(previous => {
          const next = [...previous]; const last = next[next.length - 1];
          if (last?.role === role && !last.finished) next[next.length - 1] = { role, text: (last.text + text).slice(-3000), finished };
          else if (text) next.push({ role, text: text.slice(-3000), finished });
          return next.slice(-12);
        }),
        link: id => setOffered(previous => [...new Set([...previous, id])]),
      }, locale);
      voice.current = session;
      await session.start(challenge);
    } catch { setError('CONNECTION'); setState('error'); }
  }
  const navigation = assistantNavigation(locale);
  return <div className={styles.root}>
    <AnimatePresence>
      {open && <motion.section key="panel" id="ask-chris-panel" role="dialog" aria-labelledby="ask-chris-title" aria-describedby="ask-chris-subtitle" className={styles.panel}
        initial={reduced ? false : { opacity: 0, y: 16, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? undefined : { opacity: 0, y: 12 }} transition={{ duration: reduced ? 0 : .2 }}>
        <header className={styles.header}><span className={styles.mark}><AudioLines size={22} aria-hidden="true" /></span><div><h2 id="ask-chris-title">Ask Chris AI</h2><p id="ask-chris-subtitle">{m.subtitle}</p></div><button ref={closeButton} onClick={close} aria-label={m.close} className={styles.iconButton}><X size={20} /></button></header>
        <div className={styles.content}>
          <p className={styles.eyebrow}>{m.eyebrow}</p><h3>{m.prompt}</h3><p className={styles.description}>{m.description}</p>
          <div className={styles.visualizer} data-active={active && !muted} data-speaking={state === 'speaking'} style={{ '--level': Math.min(level * 10, 1) } as CSSProperties} aria-hidden="true">
            {Array.from({ length: 29 }, (_, i) => <span key={i} style={{ '--bar': 10 + Math.sin(i * 1.8) ** 2 * 30, '--delay': `${i * -.09}s` } as CSSProperties} />)}
          </div>
          <p className={styles.status} role="status"><span data-connected={active && state !== 'connecting'} />{m[state]}</p>
          {error && <p className={styles.error} role="alert">{m.errors[error as keyof typeof m.errors]}</p>}
          {topic && <aside className={styles.suggestion} aria-label={m.suggestionTitle}><span>{m.suggestionTitle}</span><p>{m.suggestions[topic]}</p></aside>}
          <div className={styles.controls}>
            {!active ? <button className={styles.start} onClick={start} disabled={Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !challenge}><Mic size={18} aria-hidden="true" />{m.start}</button> : <><button className={styles.end} onClick={stop}><PhoneOff size={17} aria-hidden="true" />{m.end}</button><button className={styles.iconButton} disabled={state === 'connecting'} aria-label={muted ? m.unmute : m.mute} aria-pressed={muted} onClick={() => setMuted(voice.current?.toggleMute() ?? false)}>{muted ? <MicOff size={19} /> : <Mic size={19} />}</button></>}
          </div>
          <p className={styles.limit}>{m.limit}</p>
          {!active && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && <div className={styles.challenge}><p>{m.challenge}</p><Challenge key={challengeKey} locale={locale} onToken={onToken} /></div>}
          {transcript.length > 0 && <details className={styles.transcript}><summary>{m.transcript}</summary><div>{transcript.map((line, i) => <p key={i}><strong>{line.role === 'user' ? m.you : m.assistant}</strong>{line.text}</p>)}</div></details>}
          <nav className={styles.links} aria-label={m.links}>{navigation.filter(item => offered.includes(item.id) || ['safetruckai', 'resume', 'contact'].includes(item.id)).map(item => <a key={item.id} href={item.href} onClick={close}>{item.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</nav>
        </div>
        <footer className={styles.privacy}><ShieldCheck size={15} aria-hidden="true" /><p>{m.privacy}</p></footer>
      </motion.section>}
    </AnimatePresence>
    {(!heroVisible || open) && <motion.button ref={trigger} type="button" className={styles.trigger} aria-expanded={open} aria-controls="ask-chris-panel" aria-haspopup="dialog" onClick={() => open ? close() : openAssistant()} whileHover={reduced ? undefined : { y: -3 }} whileTap={reduced ? undefined : { scale: .98 }}><span className={styles.triggerIcon}><AudioLines size={20} aria-hidden="true" /></span>{m.label}<span className={styles.dot} aria-hidden="true" /></motion.button>}
  </div>;
}
