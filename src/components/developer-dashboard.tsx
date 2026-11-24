import { Activity, Braces, ChevronDown, CodeXml, Command, Database, Folder, LayoutDashboard, MoreHorizontal, Settings2, Sparkles, Terminal } from 'lucide-react';
export function DeveloperDashboard() {
  return <div aria-hidden="true" className="dashboard-scene">
    <div className="dashboard-window">
      <div className="window-bar"><div className="flex gap-1.5"><i /><i /><i /></div><span>developer / workspace</span><MoreHorizontal size={16} /></div>
      <div className="dashboard-body"><div className="dashboard-sidebar"><Command size={20} className="mb-3 text-violet-300" />{[LayoutDashboard, Folder, Braces, Database].map((Icon, i) => <div key={i} className={`sidebar-item ${i === 0 ? 'selected' : ''}`}><Icon size={17} /></div>)}<Settings2 size={17} className="mt-auto" /></div>
        <div className="dashboard-content">
          <div className="flex items-center justify-between gap-2"><div><p className="dashboard-eyebrow">THE DEVELOPER WORKSPACE</p><p className="mt-1 text-lg font-medium">Ideas into interfaces.</p></div><div className="avatar"><CodeXml size={17} /></div></div>
          <div className="mt-6 flex gap-4 border-b border-white/8 pb-3 text-xs"><span className="text-violet-300">Overview</span><span className="text-muted">Workspace</span></div>
          <div className="chart-card"><div className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><Activity size={14} className="text-violet-400" />Activity preview</span><ChevronDown size={13} /></div><div className="chart-grid"><svg viewBox="0 0 360 110" fill="none" preserveAspectRatio="none"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8B5CF6" stopOpacity=".25" /><stop offset="1" stopColor="#8B5CF6" stopOpacity="0" /></linearGradient></defs><path d="M0 90 C25 90 25 65 50 70 S80 95 105 61 S140 80 165 45 S200 65 225 32 S255 55 280 25 S320 40 360 8 V110 H0Z" fill="url(#chart-fill)" /><path d="M0 90 C25 90 25 65 50 70 S80 95 105 61 S140 80 165 45 S200 65 225 32 S255 55 280 25 S320 40 360 8" stroke="#A78BFA" strokeWidth="2.5" /></svg></div><p className="text-[10px] tracking-wide text-muted">ILLUSTRATIVE WORKSPACE · NO LIVE DATA</p></div>
          <div className="code-card"><div className="flex items-center gap-2 border-b border-white/6 px-4 py-2.5 text-xs text-muted"><Terminal size={13} />workspace.ts<MoreHorizontal size={14} className="ml-auto" /></div><div className="code-lines px-4 py-3 font-mono text-xs leading-6"><p><span className="text-violet-400">const</span> developer = &#123;</p><p className="pl-4">focus: <span className="text-indigo-300">&apos;build meaningful things&apos;</span>,</p><p className="pl-4">mindset: <span className="text-indigo-300">&apos;always learning&apos;</span></p><p>&#125;;<span className="code-cursor" /></p></div></div>
          <div className="mt-4 flex flex-wrap gap-2">{['Next.js', 'TypeScript', 'Python', 'AI / ML'].map(t => <span key={t} className="tech-chip">{t}</span>)}</div>
        </div>
      </div>
    </div>
    <div className="floating-card"><span className="floating-icon"><Sparkles size={19} /></span><div><p className="text-xs font-medium">Engineering meets intelligence</p><p className="mt-1 text-[11px] text-muted">Thoughtfully built. End to end.</p></div></div>
  </div>;
}
