/** Calendar months only; no day-level precision is implied by a YYYY-MM date. */
export function formatEmploymentDate(value: string, locale: 'en' | 'ko' = 'en') {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) return value;
  return new Intl.DateTimeFormat(locale === 'ko' ? 'ko-KR' : 'en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01T00:00:00Z`));
}

export function employmentDuration(start: string, end: string | null, currentMonth: string, locale: 'en' | 'ko' = 'en') {
  const parse = (value: string) => {
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
    return match ? Number(match[1])*12 + Number(match[2])-1 : null;
  };
  const from = parse(start), to = parse(end ?? currentMonth);
  if (from === null || to === null || to < from) return null;
  const months = to-from+1;
  const years = Math.floor(months/12), remainder = months%12;
  if (locale === 'ko') return [years ? `${years}년` : '', remainder ? `${remainder}개월` : ''].filter(Boolean).join(' ');
  return [years ? `${years}y` : '', remainder ? `${remainder}m` : ''].filter(Boolean).join(' ');
}
