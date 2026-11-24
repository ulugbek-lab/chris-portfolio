import { NextResponse, type NextRequest } from 'next/server';
import { isLocale } from './i18n/config';
export function proxy(request:NextRequest){
  const url=request.nextUrl.clone();
  const segment=url.pathname.split('/')[1];
  if(isLocale(segment))return NextResponse.next();
  const preference=request.cookies.get('portfolio_locale')?.value;
  url.pathname=url.pathname==='/'&&preference&&isLocale(preference)?`/${preference}`:'/en';
  return NextResponse.redirect(url);
}
export const config={matcher:['/((?!api|_next|.*\\..*).*)']};
