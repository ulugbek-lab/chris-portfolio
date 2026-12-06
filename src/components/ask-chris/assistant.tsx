'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import { AudioLines, Layers, FileText, Mail, Mic, MicOff, PhoneOff, X, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/i18n/provider';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { assistantNavigation } from '@/lib/ask-chris/navigation';
import type { PortfolioVoice, VoiceState } from '@/lib/ask-chris/voice';
import { useAssistantLauncher } from './launcher';
import { DocumentLink } from '../document-link';
import { Challenge } from './challenge';
import styles from './assistant.module.css';

const waveformHeights = [8, 12, 16, 34, 15, 28, 20, 38, 52, 24, 12, 14, 18, 40, 22, 14, 18, 26, 15, 32, 52, 30, 14, 10, 13, 8, 6, 10, 7];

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
  const modal = useRef<HTMLDialogElement>(null);
  const active = ['connecting', 'listening', 'thinking', 'speaking', 'muted'].includes(state);
  const stop = useCallback(() => { run.current++; voice.current?.stop(); voice.current = null; setMuted(false); }, []);
  const close = useCallback(() => { modal.current?.close(); stop(); dismissAssistant(); setTranscript([]); setOffered([]); }, [stop, dismissAssistant]);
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
  useEffect(() => {
    const element = modal.current;
    if (!open || !element) return;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    element.showModal();
    closeButton.current?.focus();
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [open]);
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
  return <>
    <dialog ref={modal} id="ask-chris-panel" aria-labelledby="ask-chris-title" aria-describedby="ask-chris-subtitle" className={styles.overlay}
      onCancel={event => { event.preventDefault(); close(); }}
      onKeyDown={event => {
        if (event.key !== 'Tab') return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, iframe, [tabindex]')).filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0);
        const first = controls[0], last = controls[controls.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {open && <motion.section className={styles.panel} data-assistant-surface
        initial={reduced ? false : { opacity: 0, y: 12, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduced ? 0 : .24, ease: [.22, 1, .36, 1] }}>
        <button ref={closeButton} type="button" onClick={close} aria-label={m.close} className={`${styles.iconButton} ${styles.close}`}><X size={23} aria-hidden="true" /></button>
        <header className={styles.header}>
          <span className={styles.mark} aria-hidden="true"><AudioLines size={42} strokeWidth={1.8} /></span>
          <h2 id="ask-chris-title">Ask Chris AI</h2>
          <p id="ask-chris-subtitle">{m.subtitle}</p>
        </header>
        <div className={styles.visualizer} data-active={active && !muted} data-speaking={state === 'speaking'} data-idle={!active} style={{ '--level': Math.min(level * 10, 1) } as CSSProperties} aria-hidden="true">
          {waveformHeights.map((height, i) => <span key={i} style={{ '--bar': `${height}px`, '--delay': `${(i * -.09).toFixed(2)}s` } as CSSProperties} />)}
        </div>
        <p className={state === 'idle' ? styles.srOnly : styles.status} role="status">{m[state]}</p>
        {error && <p className={styles.error} role="alert">{m.errors[error as keyof typeof m.errors]}</p>}
        {topic && <aside className={styles.suggestion} aria-label={m.suggestionTitle}><span>{m.suggestionTitle}</span><p>{m.suggestions[topic]}</p></aside>}
        <div className={styles.controls}>
          {!active ? <motion.button type="button" className={styles.start} onClick={start} disabled={Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) && !challenge} whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .985 }}><Mic size={24} aria-hidden="true" />{m.start}</motion.button> : <><button type="button" className={styles.end} onClick={stop}><PhoneOff size={20} aria-hidden="true" />{m.end}</button><button type="button" className={`${styles.iconButton} ${styles.mute}`} disabled={state === 'connecting'} aria-label={muted ? m.unmute : m.mute} aria-pressed={muted} onClick={() => setMuted(voice.current?.toggleMute() ?? false)}>{muted ? <MicOff size={22} aria-hidden="true" /> : <Mic size={22} aria-hidden="true" />}</button></>}
        </div>
        {active && <p className={styles.limit}>{m.limit}</p>}
        {!active && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && <div className={styles.challenge}><p>{m.challenge}</p><Challenge key={challengeKey} locale={locale} onToken={onToken} /></div>}
        {transcript.length > 0 && <details className={styles.transcript}><summary>{m.transcript}</summary><div>{transcript.map((line, i) => <p key={i}><strong>{line.role === 'user' ? m.you : m.assistant}</strong>{line.text}</p>)}</div></details>}
        <nav className={styles.links} aria-label={m.links} onClick={event => { if ((event.target as Element).closest('a')) close(); }}>
          <a href="#projects"><Layers size={19} aria-hidden="true" />{m.quickProjects}</a>
          <DocumentLink type="resume" label={messages.common.resume}><FileText size={19} aria-hidden="true" />{messages.common.resume}</DocumentLink>
          <a href="#contact"><Mail size={19} aria-hidden="true" />{m.quickContact}</a>
        </nav>
        {offered.length > 0 && <details className={styles.offered}><summary>{m.links}</summary><div>{navigation.filter(item => offered.includes(item.id)).map(item => <a key={item.id} href={item.href} onClick={close}>{item.label}</a>)}</div></details>}
        <details className={styles.privacy}><summary><ShieldCheck size={14} aria-hidden="true" /><span>{m.privacyShort}</span></summary><p>{m.privacy}</p></details>
      </motion.section>}
    </dialog>
    {!heroVisible && <div className={styles.root}><motion.button ref={trigger} type="button" className={styles.trigger} aria-expanded={open} aria-controls="ask-chris-panel" aria-haspopup="dialog" onClick={() => openAssistant()} whileHover={reduced ? undefined : { y: -3 }} whileTap={reduced ? undefined : { scale: .98 }}><span className={styles.triggerIcon}><AudioLines size={20} aria-hidden="true" /></span>{m.label}<span className={styles.dot} aria-hidden="true" /></motion.button></div>}
  </>;
}
