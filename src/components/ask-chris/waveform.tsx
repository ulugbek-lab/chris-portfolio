import type { CSSProperties } from 'react';
import styles from './waveform.module.css';

// The original voice waveform silhouette is shared by both entry points.
const heights = [8, 12, 16, 34, 15, 28, 20, 38, 52, 24, 12, 14, 18, 40, 22, 14, 18, 26, 15, 32, 52, 30, 14, 10, 13, 8, 6, 10, 7];
type Props = { mode: 'voice'; active: boolean; speaking: boolean; idle: boolean; level: number } | { mode: 'text'; state: 'idle' | 'thinking' | 'responding' };
export function YukiWaveform(props: Props) {
  const voice = props.mode === 'voice';
  return <div className={`${styles.waveform} ${voice ? styles.voice : styles.text}`} data-yuki-waveform={props.mode}
    data-state={voice ? undefined : props.state}
    data-active={voice ? props.active : undefined} data-speaking={voice ? props.speaking : undefined} data-idle={voice ? props.idle : undefined}
    style={voice ? { '--level': props.level } as CSSProperties : undefined} aria-hidden="true">
    {heights.map((height,i) => <span key={i} style={{ '--bar': `${height}px`, '--delay': `${(i * -.09).toFixed(2)}s` } as CSSProperties} />)}
  </div>;
}
