'use client';

import { useLocale } from '@/i18n/provider';
import { ProfileImage } from './profile-image';
import { useSyncExternalStore } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { CodeXml } from 'lucide-react';
import { portrait } from '@/config/portfolio';
import { motionTokens } from '@/lib/motion';
import styles from './portrait.module.css';

const pointerQuery = '(hover: hover) and (pointer: fine) and (min-width: 1024px)';
function subscribePointer(onChange: () => void) {
  const media=window.matchMedia(pointerQuery);media.addEventListener('change',onChange);
  return()=>media.removeEventListener('change',onChange);
}
const pointerSnapshot=()=>window.matchMedia(pointerQuery).matches;
const noPointer=()=>false;

export function Portrait() {
  const {messages:m}=useLocale();
  const reduced=useMotionPreference();
  const finePointer=useSyncExternalStore(subscribePointer,pointerSnapshot,noPointer);
  const canTilt=finePointer&&!reduced;
  const x=useMotionValue(0), y=useMotionValue(0);
  const rotateX=useSpring(x,{stiffness:160,damping:22,mass:.5});
  const rotateY=useSpring(y,{stiffness:160,damping:22,mass:.5});
  return <motion.figure className={styles.scene} data-portrait-scene data-tilt-enabled={canTilt} initial={{opacity:1,y:0}}
    animate={reduced?undefined:{opacity:[.92,1],y:[18,0]}} transition={{duration:motionTokens.entrance,delay:reduced?0:.18,ease:motionTokens.ease}}
    style={{rotateX:canTilt?rotateX:0,rotateY:canTilt?rotateY:0,transformPerspective:1000}}
    onPointerMove={event=>{if(!canTilt||event.pointerType==='touch')return;const bounds=event.currentTarget.getBoundingClientRect();x.set(-((event.clientY-bounds.top)/bounds.height-.5)*5);y.set(((event.clientX-bounds.left)/bounds.width-.5)*5);}}
    onPointerLeave={()=>{x.set(0);y.set(0);}}>
    <motion.div aria-hidden="true" className={styles.glow} initial={{opacity:.45,scale:1}} animate={reduced?undefined:{opacity:[.35,.6,.35],scale:[1,1.04,1]}} transition={{duration:9,repeat:Infinity,ease:'easeInOut'}}/>
    <div className={styles.topline}><span>{m.portrait.top}</span><CodeXml size={17} aria-hidden="true"/></div>
    <div className={styles.frame} data-portrait-frame>
      <ProfileImage hero className={styles.image} style={{objectPosition:portrait.objectPosition}} />
    </div>
    <figcaption className={styles.caption}><span>{m.portrait.left}</span><span>{m.portrait.right}</span></figcaption>
    <span aria-hidden="true" className={styles.accent}>{m.portrait.accent}</span>
  </motion.figure>;
}
