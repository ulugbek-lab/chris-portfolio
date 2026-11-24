'use client';
import Link from 'next/link';
import {useLocale} from '@/i18n/provider';
export default function NotFound(){const {locale,messages:m}=useLocale();return <main className="container-shell not-found"><h1>{m.notFound.title}</h1><p>{m.notFound.description}</p><Link href={`/${locale}`}>{m.notFound.back}</Link></main>;}
