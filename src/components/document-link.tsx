'use client';

import type { ReactNode } from 'react';
import { documents, type DocumentType } from '@/config/documents';
import { useLocale } from '@/i18n/provider';
import { ConfiguredLink } from './configured-link';

export function DocumentLink({type,label,children,className}:{type:DocumentType;label:string;children:ReactNode;className?:string}) {
  const {locale}=useLocale();
  const document=documents[locale][type];
  return <ConfiguredLink href={document.url} label={label} download={document.filename} className={className}>{children}</ConfiguredLink>;
}
