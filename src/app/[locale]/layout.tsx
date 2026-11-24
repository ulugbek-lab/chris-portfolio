import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { redirect } from 'next/navigation';
import { getMessages } from '@/i18n/messages';
import { LocaleProvider } from '@/i18n/provider';
import { isLocale, locales } from '@/i18n/config';
import { siteUrl } from '@/config/portfolio';
import '../globals.css';
const sans=Geist({variable:'--font-geist-sans',subsets:['latin']});
const mono=Geist_Mono({variable:'--font-geist-mono',subsets:['latin']});
type Props={children:React.ReactNode;params:Promise<{locale:string}>};
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export async function generateMetadata({params}:Omit<Props,'children'>):Promise<Metadata>{
  const {locale}=await params;if(!isLocale(locale))return {};
  const m=getMessages(locale);
  return {title:m.meta.title,description:m.meta.description,
    ...(siteUrl?{metadataBase:new URL(siteUrl),alternates:{canonical:`/${locale}`,languages:{en:'/en',ko:'/ko','x-default':'/en'}}}:{}),
    openGraph:{title:m.meta.title,description:m.meta.description,type:'website',locale:locale==='ko'?'ko_KR':'en_US',alternateLocale:locale==='ko'?['en_US']:['ko_KR'],...(siteUrl?{url:new URL(`/${locale}`,siteUrl).href}:{})}};
}
export default async function LocaleLayout({children,params}:Props){
  const {locale}=await params;if(!isLocale(locale))redirect('/en');
  return <html lang={locale} className={`${sans.variable} ${mono.variable} h-full antialiased`}><head>{!siteUrl&&<><link rel="alternate" hrefLang="en" href="/en"/><link rel="alternate" hrefLang="ko" href="/ko"/><link rel="alternate" hrefLang="x-default" href="/en"/></>}</head><body className="min-h-full flex flex-col"><LocaleProvider locale={locale} messages={getMessages(locale)}>{children}</LocaleProvider></body></html>;
}
