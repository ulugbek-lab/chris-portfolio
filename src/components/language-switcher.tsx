'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState} from 'react';
import {motion} from 'motion/react';
import {useLocale} from '@/i18n/provider';
import {useMotionPreference} from '@/hooks/use-motion-preference';
import styles from './navbar.module.css';
export function LanguageSwitcher(){
 const {locale,messages:m}=useLocale();const pathname=usePathname();const reduced=useMotionPreference();const [suffix,setSuffix]=useState('');
 useEffect(()=>{const update=()=>setSuffix(location.search+location.hash);update();window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
 return <div className={styles.languages} role="group" aria-label={m.nav.language}>{(['en','ko'] as const).map(language=><Link key={language} href={`${pathname.replace(/^\/(en|ko)(?=\/|$)/,`/${language}`)}${suffix}`} hrefLang={language} lang={language} aria-label={language==='en'?m.nav.switchEn:m.nav.switchKo} aria-current={locale===language?'true':undefined} onClick={()=>{document.cookie=`portfolio_locale=${language}; Path=/; Max-Age=31536000; SameSite=Lax`;}}>{locale===language&&<motion.span aria-hidden="true" className={styles.languageActive} layoutId="language-active" transition={{duration:reduced?0:.2}}/>}<span>{language==='en'?'EN':'한국어'}</span></Link>)}</div>;
}
