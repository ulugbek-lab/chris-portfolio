'use client';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: Record<string, unknown>) => string;
      remove: (id: string) => void;
    };
  }
}
export function Challenge({ onToken, locale }: { onToken: (token: string) => void; locale: 'en' | 'ko' }) {
  const element = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!ready || !element.current || !window.turnstile || !sitekey) return;
    const id = window.turnstile.render(element.current, {
      sitekey, action: 'ask-chris', theme: 'dark', language: locale, size: 'flexible',
      callback: onToken, 'expired-callback': () => onToken(''), 'error-callback': () => onToken(''),
    });
    return () => { window.turnstile?.remove(id); onToken(''); };
  }, [ready, locale, onToken]);
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return null;
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setReady(true)} /><div ref={element} /></>;
}
