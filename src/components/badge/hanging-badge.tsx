'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { CodeXml, Grip, RotateCw } from 'lucide-react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { useLocale } from '@/i18n/provider';
import styles from './hanging-badge.module.css';
import { badgePhoto } from './badge-config';

const BadgeScene = dynamic(() => import('./badge-scene'), { ssr: false });


class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
}

export function HangingBadge() {
  const { messages: m } = useLocale();
  const reduced = useMotionPreference();
  const root = useRef<HTMLElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const [eligible, setEligible] = useState(false);
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [back, setBack] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || reduced) return;
    let nearby = false;
    let checked = false;
    const update = () => {
      setActive(nearby && !document.hidden);
      if (nearby && !checked) { checked = true; setEligible(hasWebGL()); }
    };
    const observer = new IntersectionObserver(([entry]) => { nearby = entry.isIntersecting; update(); }, { rootMargin: '100px' });
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, [reduced]);
  const showScene = eligible && !reduced && !failed;
  const live = showScene && ready;
  return <figure ref={root} className={styles.stage} data-hanging-badge data-badge-mode={live ? '3d' : 'static'} data-badge-side={back ? 'back' : 'front'} aria-label={m.badge.label}>
    <div className={styles.viewport}>
      {!live && <div className={styles.static} data-static-badge>
        <div className={styles.strap} aria-hidden="true" /><div className={styles.ring} aria-hidden="true" />
        <div className={`${styles.card} ${back ? styles.back : ''}`}>
          <span className={styles.slot} aria-hidden="true" />
          {back ? <><p className={styles.brand}>CHRIS<span>.</span></p><p className={styles.name}>Ulugbek<br />Toshtemirov</p><p className={styles.roles}>{m.badge.role}<br />{m.badge.aiRole}</p><CodeXml className={styles.code} size={25} aria-hidden="true" /></> : <Image src={badgePhoto} width={768} height={1045} unoptimized loading="eager" className={styles.photo} alt={m.badge.photoAlt} />}
        </div>
      </div>}
      {showScene && <SceneBoundary onError={() => setFailed(true)}><BadgeScene root={root} dragHandle={handle} back={back} onBackChange={setBack} active={active} onReady={() => setReady(true)} onError={() => setFailed(true)} labels={m.badge} /></SceneBoundary>}
    </div>
    <figcaption className={styles.controls}>
      <button ref={handle} type="button" className={styles.handle} disabled={!live} aria-label={m.badge.dragLabel} title={m.badge.keyboardHint}><Grip size={14} aria-hidden="true" />{m.badge.hint}</button>
      <button type="button" className={styles.flip} onClick={() => setBack(value => !value)} aria-pressed={back}><RotateCw size={14} aria-hidden="true" />{m.badge.flip}</button>
    </figcaption>
    <p className={styles.srOnly} aria-live="polite">{back ? `${m.badge.backLabel}: CHRIS. Ulugbek Toshtemirov. ${m.badge.role}. ${m.badge.aiRole}.` : m.badge.photoAlt}</p>
  </figure>;
}
