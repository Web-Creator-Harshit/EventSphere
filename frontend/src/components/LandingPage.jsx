import { CalendarDays, Globe, MapPin, Users } from 'lucide-react';
import { assetUrl } from '../services/api';
import { fmtDateTime } from '../utils/format';
import RegistrationForm from './RegistrationForm';

const ITEM_LAYOUT = { SCHEDULE: 'timeline', SPEAKERS: 'cards', SPONSORS: 'cards', FAQ: 'faq', HIGHLIGHTS: 'cards' };

function Items({ type, items, color }) {
  const layout = ITEM_LAYOUT[type];
  if (!items?.length) return null;
  if (layout === 'timeline') {
    return (
      <ol className="mt-4 space-y-4 border-l-2 pl-5" style={{ borderColor: color }}>
        {items.map((it, i) => (
          <li key={i}>
            {it.subtitle && <p className="text-sm font-semibold" style={{ color }}>{it.subtitle}</p>}
            <p className="font-medium">{it.title}</p>
            {it.text && <p className="whitespace-pre-line text-sm text-slate-600">{it.text}</p>}
          </li>
        ))}
      </ol>
    );
  }
  if (layout === 'faq') {
    return (
      <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200">
        {items.map((it, i) => (
          <details key={i} className="group p-4">
            <summary className="cursor-pointer font-medium">{it.title}</summary>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{it.text}</p>
          </details>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-xl border border-slate-200 p-4">
          <p className="font-semibold">{it.title}</p>
          {it.subtitle && <p className="text-sm font-medium" style={{ color }}>{it.subtitle}</p>}
          {it.text && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{it.text}</p>}
        </div>
      ))}
    </div>
  );
}

function SectionView({ section, event, color }) {
  const showContact = section.type === 'CONTACT' && !section.content && !section.items?.length;
  return (
    <section className="py-8" id={`section-${section.type.toLowerCase()}`}>
      <h2 className="text-2xl font-bold" style={{ color }}>{section.title}</h2>
      {section.content && <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{section.content}</p>}
      {section.type === 'VENUE' && !section.content && event.venue && <p className="mt-3 text-slate-700">{event.venue}</p>}
      {showContact && (
        <div className="mt-3 space-y-1 text-slate-700">
          {event.organizerName && <p>{event.organizerName}</p>}
          {event.contactEmail && <p>{event.contactEmail}</p>}
          {event.contactPhone && <p>{event.contactPhone}</p>}
        </div>
      )}
      <Items type={section.type} items={section.items} color={color} />
    </section>
  );
}

/** The public landing page. Used for the visitor page and for the organiser's preview. */
export default function LandingPage({ event, preview = false }) {
  const color = event.themeColor || '#4f46e5';
  const style = { fontFamily: `'${event.fontFamily || 'Inter'}', system-ui, sans-serif` };
  const minimal = event.template === 'MINIMAL';
  const banner = assetUrl(event.bannerUrl);
  const logo = assetUrl(event.logoUrl || event.organizationLogoUrl);

  const meta = (
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      <span className="flex items-center gap-1.5"><CalendarDays size={16} /> {fmtDateTime(event.startAt)} – {fmtDateTime(event.endAt)}</span>
      {event.venue && <span className="flex items-center gap-1.5"><MapPin size={16} /> {event.venue}</span>}
      <span className="flex items-center gap-1.5"><Globe size={16} /> {event.mode === 'ONLINE' ? 'Online' : 'In person'}</span>
      <span className="flex items-center gap-1.5"><Users size={16} /> {event.seatsRemaining} seats left</span>
    </div>
  );

  return (
    <div className="bg-white text-slate-900" style={style}>
      {minimal ? (
        <header className="mx-auto max-w-4xl px-4 pt-10">
          {logo && <img src={logo} alt="" className="mb-4 h-12 w-12 rounded-lg object-cover" />}
          {event.category && <p className="text-sm font-semibold uppercase tracking-wide" style={{ color }}>{event.category}</p>}
          <h1 className="mt-1 text-4xl font-bold">{event.heroHeading || event.title}</h1>
          {event.heroSubheading && <p className="mt-2 text-lg text-slate-600">{event.heroSubheading}</p>}
          <div className="text-slate-700">{meta}</div>
          {banner && <img src={banner} alt="" className="mt-6 max-h-96 w-full rounded-xl object-cover" />}
          <a href="#register" className="mt-6 inline-block rounded-lg px-6 py-3 font-semibold text-white" style={{ background: color }}>Register now</a>
        </header>
      ) : (
        <header className="relative text-white" style={{ background: banner ? undefined : `linear-gradient(135deg, ${color}, #0f172a)` }}>
          {banner && <><img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-slate-900/60" /></>}
          <div className="relative mx-auto max-w-4xl px-4 py-16 md:py-24">
            {logo && <img src={logo} alt="" className="mb-4 h-14 w-14 rounded-lg bg-white/90 object-cover" />}
            {event.category && <p className="text-sm font-semibold uppercase tracking-wide opacity-90">{event.category}</p>}
            <h1 className="mt-1 text-4xl font-bold md:text-5xl">{event.heroHeading || event.title}</h1>
            {event.heroSubheading && <p className="mt-3 text-lg opacity-90">{event.heroSubheading}</p>}
            {meta}
            <a href="#register" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold" style={{ color }}>Register now</a>
          </div>
        </header>
      )}

      <div className="mx-auto max-w-4xl px-4">
        {event.sections.map((s) => <SectionView key={s.id} section={s} event={event} color={color} />)}

        <section id="register" className="py-10">
          <h2 className="mb-1 text-2xl font-bold" style={{ color }}>Register</h2>
          <RegistrationForm event={event} color={color} preview={preview} />
        </section>
      </div>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        Organized by {event.organizationName || event.organizerName || 'the organizer'} · Powered by EventSphere
      </footer>
    </div>
  );
}
