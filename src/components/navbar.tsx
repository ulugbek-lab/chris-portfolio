'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeXml, Menu, X, Download } from 'lucide-react';
import { sections, identity } from '@/config/portfolio';
import { useMotionPreference } from '@/hooks/use-motion-preference';
import { motionTokens } from '@/lib/motion';
import styles from './navbar.module.css';
import { useLocale } from '@/i18n/provider';
import { LanguageSwitcher } from './language-switcher';
import { DocumentLink } from './document-link';

export function Navbar() {
  const {messages:m}=useLocale();
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState('home');
  const toggle = useRef<HTMLButtonElement>(null);
  const reduced = useMotionPreference();
  useEffect(() => {
    const anchors = ['home',...sections.map(section=>section.toLowerCase())];
    let pending = 0;
    const update = () => {
      pending = 0;
      let current='home';
      for (const id of anchors) {
        const element=document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= window.innerHeight*.32) current=id;
      }
      setActive(current);
    };
    const onScroll=()=>{if(!pending) pending=requestAnimationFrame(update);};
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);
    update();
    return()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);cancelAnimationFrame(pending);};
  },[]);
  const items = [{ id:'home', label:m.nav.home },...sections.map(section=>({id:section.toLowerCase(),label:m.nav[section.toLowerCase() as keyof typeof m.nav]}))];
  return <header className={styles.header} onKeyDown={event=>{if(event.key==='Escape'&&open){setOpen(false);toggle.current?.focus();}}}>
    <div className={styles.pill}>
      <a href="#home" className={styles.wordmark} aria-label={m.nav.homeLabel}><CodeXml size={22} aria-hidden="true" /><span>{identity.displayName}<span className={styles.wordmarkDot}>.</span></span></a>
      <nav aria-label={m.nav.main} className={styles.desktop}>{items.map(item=><a key={item.id} href={`#${item.id}`} aria-current={active===item.id?'location':undefined} className={styles.navLink} onClick={()=>setActive(item.id)}>{active===item.id&&<motion.span aria-hidden="true" className={styles.activeHighlight} layoutId="active-navigation" transition={{duration:reduced?0:.3,ease:motionTokens.ease}}/>}<span>{item.label}</span></a>)}</nav>
      <div className={styles.navActions}><LanguageSwitcher /><DocumentLink type="resume" label={m.common.resume} className={styles.resume}><Download size={14} aria-hidden="true"/>{m.common.resume}</DocumentLink>
      <button ref={toggle} type="button" className={styles.toggle} aria-label={open?m.nav.close:m.nav.open} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(!open)}>{open?<X size={21} aria-hidden="true"/>:<Menu size={21} aria-hidden="true"/>}</button></div>
    </div>
    <AnimatePresence initial={false}>{open&&<motion.nav key="mobile-menu" id="mobile-navigation" aria-label={m.nav.mobile} className={styles.mobile} initial={reduced?false:{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:reduced?0:-6}} transition={{duration:reduced?0:.2}}>{items.map(item=><a key={item.id} href={`#${item.id}`} aria-current={active===item.id?'location':undefined} onClick={()=>{setOpen(false);setActive(item.id);}}>{item.label}<span aria-hidden="true">↗</span></a>)}<DocumentLink type="resume" label={m.common.resume} className={`${styles.resume} ${styles.mobileResume}`}><Download size={16} aria-hidden="true"/>{m.common.resume}</DocumentLink></motion.nav>}</AnimatePresence>
  </header>;
}
