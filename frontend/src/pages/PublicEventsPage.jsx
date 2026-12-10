import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Search } from 'lucide-react';
import { assetUrl, errMsg, publicApi } from '../services/api';
import { EmptyState, ErrorBox, PageLoader } from '../components/ui';
import { fmtDateTime } from '../utils/format';

export default function PublicEventsPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => { publicApi.events().then(setEvents).catch((e) => setError(errMsg(e))); }, []);
  const filtered = useMemo(() => (events || []).filter((e) => `${e.title} ${e.category || ''} ${e.venue || ''} ${e.organizationName || ''}`.toLowerCase().includes(q.toLowerCase())), [events, q]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold">Discover events</h1>
        <p className="mt-1 text-slate-500">Browse published events and register in minutes.</p>
        <div className="relative mx-auto mt-4 max-w-md">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input className="input pl-9" placeholder="Search events…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search events" />
        </div>
      </div>
      {error ? <ErrorBox message={error} /> : !events ? <PageLoader /> : filtered.length === 0 ? (
        <EmptyState title={events.length ? 'No events match your search' : 'No events published yet'} hint="Check back soon." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((e) => (
            <Link key={e.slug} to={`/event/${e.slug}`} className="card overflow-hidden p-0 transition hover:shadow-md">
              <div className="h-36 bg-slate-200" style={{ background: e.bannerUrl ? undefined : `linear-gradient(135deg, ${e.themeColor}, #0f172a)` }}>
                {e.bannerUrl && <img src={assetUrl(e.bannerUrl)} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="p-4">
                {e.category && <p className="text-xs font-semibold uppercase text-indigo-600">{e.category}</p>}
                <h2 className="font-semibold">{e.title}</h2>
                <p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><CalendarDays size={14} /> {fmtDateTime(e.startAt)}</p>
                {e.venue && <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} /> {e.venue}</p>}
                <p className="mt-2 text-xs text-slate-400">by {e.organizationName}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
