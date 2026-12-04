import { getMessages } from '@/i18n/messages';
import { resolveLocale } from '@/i18n/config';
import { portfolioCalendar } from '@/lib/calendar';
import { TechnologyMarquee } from '@/components/technology-marquee';
import { AssistantLauncherProvider } from '@/components/ask-chris/launcher';
import { AskChrisAssistant } from '@/components/ask-chris/assistant';
import { Navbar } from '@/components/navbar';
import { Hero } from '@/components/hero';
import { About } from '@/components/about';
import { Services } from '@/components/services';
import { Experience } from '@/components/experience';
import { Contact, FinalCTA, Footer } from '@/components/contact';
import { FeaturedProjects } from '@/components/FeaturedProjects';

export default async function Home({params}:{params:Promise<{locale:string}>}) {
  const locale=resolveLocale((await params).locale);
  const m=getMessages(locale);
  const calendar=await portfolioCalendar();
  return <AssistantLauncherProvider>
    <a className="skip-link" href="#main">{m.common.skip}</a><Navbar />
    <main id="main"><Hero/><TechnologyMarquee /><About /><Services />
      <div className="container-shell"><FeaturedProjects /></div>
      <Experience currentMonth={calendar.currentMonth}/><Contact /><FinalCTA />
    </main><Footer year={calendar.year}/><AskChrisAssistant />
  </AssistantLauncherProvider>;
}
