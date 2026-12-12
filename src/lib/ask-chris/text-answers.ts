import { background, identity, contact } from '@/config/portfolio';
import { projects } from '@/data/projects';
import { formatEmploymentDate } from '@/lib/experience';
import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';

export type PortfolioAnswer = { paragraphs: string[]; links: { label: string; href: string }[] };
export type QuestionTopic = 'projects' | 'stack' | 'experience' | 'education';

/** Local, deterministic retrieval of public facts; no model, credentials, or visitor storage. */
export function findPortfolioAnswer(question: string, locale: Locale, m: Messages, preset?: QuestionTopic): PortfolioAnswer {
  if (!question.trim() || question.length > 320) throw new Error('Invalid question');
  const q = question.normalize('NFKC').toLowerCase();
  const matchedProjects = projects.filter(p => q.includes(p.title.toLowerCase()) || q.includes(p.id) || q.includes(p.slug));
  const projectAnswer = (items: typeof projects): PortfolioAnswer => ({
    paragraphs: items.map(p => `${p.title} — ${m.projects.content[p.id as keyof typeof m.projects.content].description}`),
    links: items.map(p => ({ label: p.title, href: `#${p.slug}-title` })),
  });
  // Project names take priority: even a misleading question receives the real project description.
  if (matchedProjects.length) return projectAnswer(matchedProjects);
  const technologyProjects = projects.filter(p => p.technologies.some(tech => tech.length >= 3 && q.includes(tech.toLowerCase())));
  if (!preset && technologyProjects.length) return projectAnswer(technologyProjects.slice(0, 3));
  if (!preset && /contact|email|reach|연락|이메일/.test(q)) return { paragraphs: [contact.email], links: [{ label: m.nav.contact, href: '#contact' }] };
  if (!preset && /who is chris|about chris|background|크리스.*누구|자기소개|개발자 소개/.test(q)) return { paragraphs: [`${identity.fullName} (Chris) · ${m.hero.role}`, m.about.intro], links: [{ label: m.nav.about, href: '#about' }] };
  const topic = preset ?? (
    /education|university|study|studied|degree|graduate|학력|학교|대학|공부|졸업/.test(q) ? 'education' :
    /experience|employ|career|company|companies|worked|furong|nextbrain|경력|회사|직장|근무/.test(q) ? 'experience' :
    /tech|stack|skill|language|framework|기술|스택|역량|언어|프레임워크/.test(q) ? 'stack' :
    /project|built|build|portfolio|프로젝트|만들|개발한|포트폴리오/.test(q) ? 'projects' : undefined
  );
  if (topic === 'projects') return projectAnswer(projects);
  if (topic === 'stack') return {
    paragraphs: [m.yukiText.stackIntro, [...new Set(projects.flatMap(p => p.technologies))].join(' · ')],
    links: [{ label: m.services.heading, href: '#services' }, { label: m.nav.projects, href: '#projects' }],
  };
  if (topic === 'experience') return {
    paragraphs: background.experience.map(entry => {
      const copy = m.experience.content[entry.id as keyof typeof m.experience.content];
      const end = entry.endDate ? formatEmploymentDate(entry.endDate, locale) : m.experience.present;
      return `${entry.organization} · ${copy.title} (${formatEmploymentDate(entry.startDate, locale)} — ${end}). ${copy.summary}`;
    }),
    links: [{ label: m.nav.experience, href: '#experience' }],
  };
  if (topic === 'education') return { paragraphs: [m.yukiText.education], links: [{ label: m.about.university, href: '#about' }] };
  return { paragraphs: [m.yukiText.unknown], links: [{ label: m.nav.about, href: '#about' }, { label: m.nav.contact, href: '#contact' }] };
}
