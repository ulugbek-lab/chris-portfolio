'use client';

import {useLocale} from '@/i18n/provider';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { contact } from '@/config/portfolio';
import { BrandLogo } from './brand';
import styles from './editorial.module.css';

export function CopyKakao({compact=false}:{compact?:boolean}){
  const {locale,messages:m}=useLocale();
  const [feedback,setFeedback]=useState<'copied'|'failed'|''>('');
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  async function copy(){
    try{await navigator.clipboard.writeText(contact.kakaoTalkId);setFeedback('copied');}
    catch{setFeedback('failed');}
    if(timer.current)clearTimeout(timer.current);
    timer.current=setTimeout(()=>setFeedback(''),3000);
  }
  return <div className={`${styles.kakaoRow} ${compact?styles.kakaoCompact:''}`}>
    <BrandLogo icon="kakaotalk" size={compact?17:20}/><div><span className={styles.kakaoLabel}>{locale==='ko'?'카카오톡':'KakaoTalk'}</span><span className={styles.kakaoId}>{contact.kakaoTalkId}</span></div>
    <button type="button" onClick={copy} className={styles.copyButton} aria-label={m.common.copy} title={m.common.copy}>{feedback==='copied'?<Check size={16} aria-hidden="true"/>:<Copy size={16} aria-hidden="true"/>}</button><span role="status" className={styles.copyFeedback}>{feedback==='copied'?m.common.copied:feedback==='failed'?m.common.copyFailed:''}</span>
  </div>;
}
