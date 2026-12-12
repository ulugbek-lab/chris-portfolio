'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowUp, AudioLines, Mic, X, ArrowUpRight } from 'lucide-react';
import { useLocale } from '@/i18n/provider';
import { useAssistantLauncher } from './launcher';
import type { PortfolioAnswer, QuestionTopic } from '@/lib/ask-chris/text-answers';
import styles from './ask-yuki.module.css';
import { YukiWaveform } from './waveform';

type Phase = 'idle' | 'thinking' | 'responding' | 'complete' | 'error';
const THINKING_MS = 600;
const REVEAL_MS = 560;
function waitForPresentation(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const abort = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); reject(new DOMException('Cancelled', 'AbortError')); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, Math.max(0, ms));
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
}
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AskYuki() {
  const { locale, messages } = useLocale();
  const m = messages.yukiText;
  const id = useId();
  const inputId = `${id}-question`, helperId = `${id}-helper`, errorId = `${id}-error`;
  const { open, openAssistant } = useAssistantLauncher();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<PortfolioAnswer | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [segments, setSegments] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [error, setError] = useState('');
  const [validation, setValidation] = useState('');
  const [submitted, setSubmitted] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const run = useRef(0);
  const current = useRef<{ controller: AbortController; question: string; busy: boolean } | null>(null);
  const animation = useRef<number | null>(null);
  const pending = phase === 'thinking' || phase === 'responding';
  function cancel() {
    current.current?.controller.abort();
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
  }
  useEffect(() => () => {
    run.current++;
    current.current?.controller.abort();
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    // Next.js Activity can hide/cache this page without destroying its state.
    // Dispose presentation state as well, so returning cannot revive a stopped loader.
    setPhase('idle'); setSubmitted(''); setAnswer(null); setSegments([]); setVisibleCount(0); setError('');
  }, []);

  async function ask(text: string, preset?: QuestionTopic) {
    const value = text.trim();
    if (!value || value.length > 320) { setValidation(value ? m.tooLong : m.empty); return; }
    if (current.current?.busy && value === current.current.question && !current.current.controller.signal.aborted) return;
    cancel();
    const request = ++run.current;
    const controller = new AbortController();
    current.current = { controller, question: value, busy: true };
    const started = performance.now();
    setQuestion(value); setSubmitted(value); setAnswer(null); setSegments([]); setVisibleCount(0);
    setError(''); setValidation(''); setPhase('thinking');
    try {
      const { findPortfolioAnswer } = await import('@/lib/ask-chris/text-answers');
      if (controller.signal.aborted || request !== run.current) return;
      const result = findPortfolioAnswer(value, locale, messages, preset);
      // This is presentation of a complete local answer, not model streaming or reasoning.
      if (!reducedMotion()) await waitForPresentation(THINKING_MS - (performance.now() - started), controller.signal);
      if (controller.signal.aborted || request !== run.current) return;
      const words = [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(result.paragraphs.join('\n\n'))].map(part => part.segment);
      setAnswer(result); setSegments(words);
      if (reducedMotion()) { current.current.busy = false; setVisibleCount(words.length); setPhase('complete'); return; }
      setPhase('responding');
      const revealStarted = performance.now();
      let lastUpdate = -Infinity;
      const reveal = (now: number) => {
        if (controller.signal.aborted || request !== run.current) return;
        const progress = reducedMotion() ? 1 : Math.min(1, (now - revealStarted) / REVEAL_MS);
        if (now - lastUpdate >= 70 || progress === 1) {
          setVisibleCount(Math.ceil(words.length * progress));
          lastUpdate = now;
        }
        if (progress < 1) animation.current = requestAnimationFrame(reveal);
        else { animation.current = null; if (current.current) current.current.busy = false; setPhase('complete'); }
      };
      animation.current = requestAnimationFrame(reveal);
    } catch {
      if (!controller.signal.aborted && request === run.current) { if (current.current) current.current.busy = false; setError(m.error); setPhase('error'); }
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void ask(question); }
  function closeAnswer() {
    run.current++; cancel();
    setAnswer(null); setError(''); setValidation(''); setPhase('idle'); setSegments([]); setVisibleCount(0); setSubmitted('');
    input.current?.focus();
  }
  return <div className={styles.root} data-yuki-text>
    <div className={styles.labelRow}><label htmlFor={inputId}>{m.label}</label><span>{m.identity}</span></div>
    <form className={styles.form} onSubmit={submit} noValidate aria-label={m.label} aria-busy={pending}>
      <AudioLines size={22} className={styles.identity} aria-hidden="true" />
      <input ref={input} id={inputId} data-yuki-question type="text" required value={question} onChange={event => { setQuestion(event.target.value); setValidation(''); }} maxLength={320} placeholder={m.placeholder} aria-describedby={`${helperId}${validation ? ` ${errorId}` : ''}`} aria-invalid={Boolean(validation)} autoComplete="off" />
      <button type="button" className={styles.microphone} aria-label={messages.hero.talk} title={messages.hero.talk} aria-haspopup="dialog" aria-controls="ask-chris-panel" aria-expanded={open} onClick={() => openAssistant()}><Mic size={20} aria-hidden="true" /></button>
      <button type="submit" className={styles.send} disabled={!question.trim() || (pending && question.trim() === submitted)} aria-label={m.send} title={m.send}><ArrowUp size={19} aria-hidden="true" /></button>
    </form>
    <div className={styles.suggestions} aria-label={messages.askChris.suggestionTitle}>
      {(['projects','stack','experience','education'] as const).map(topic => <button key={topic} type="button" disabled={pending && submitted === m.suggestions[topic]} onClick={() => void ask(m.suggestions[topic], topic)}>{m.suggestions[topic]}</button>)}
    </div>
    <p id={helperId} className={styles.helper}>{m.helper}</p>
    {validation && <p id={errorId} className={styles.error} role="alert">{validation}</p>}
    {submitted && <section className={styles.answer} aria-label={m.answerLabel} data-yuki-answer data-phase={phase}>
      <header><span className={styles.answerIdentity}><AudioLines size={17} aria-hidden="true" /><strong>{messages.askChris.assistant}</strong><small>{m.verified}</small></span><button type="button" aria-label={m.close} onClick={closeAnswer}><X size={17} aria-hidden="true" /></button></header>
      <div className={styles.answerBody} tabIndex={0}>
        <p className={styles.question}>{submitted}</p>
        <div className={styles.responseState}>
          <YukiWaveform mode="text" state={phase === 'thinking' ? 'thinking' : phase === 'responding' ? 'responding' : 'idle'} />
          <span aria-hidden="true">{phase === 'thinking' ? m.thinking : phase === 'responding' ? m.responding : ''}</span>
        </div>
        <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">{phase === 'thinking' ? m.thinking : phase === 'responding' ? m.responding : phase === 'complete' ? m.complete : ''}</p>
        {error && <div><p className={styles.error} role="alert">{error}</p><button type="button" className={styles.retry} onClick={() => void ask(submitted)}>{m.retry}</button></div>}
        {answer && <div className={styles.responseGrid}>
          {/* Reserve the real answer's space once; partial word groups never resize it. */}
          <div className={styles.responseSizer} aria-hidden="true" inert>{answer.paragraphs.map((p,i) => <p key={i}>{p}</p>)}<div className={styles.links}>{answer.links.map(link => <a key={link.href} href={link.href} tabIndex={-1}>{link.label}<ArrowUpRight size={13} /></a>)}</div></div>
          <div className={styles.responseVisible} data-yuki-content aria-hidden={phase === 'responding' || undefined}>
            {(phase === 'complete' ? answer.paragraphs : segments.slice(0,visibleCount).join('').split('\n\n')).map((p,i) => <p key={i}>{p}</p>)}
            {phase === 'complete' && <div className={styles.links}>{answer.links.map(link => <a key={link.href} href={link.href}>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>}
          </div>
        </div>}
      </div>
    </section>}
  </div>;
}
