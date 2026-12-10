import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Users } from 'lucide-react';
import { eventApi, errMsg } from '../services/api';
import { EmptyState, ErrorBox, PageLoader, StatusBadge } from '../components/ui';
import { fmtDateTime } from '../utils/format';

export default function EventsPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { setError(''); eventApi.list().then(setEvents).catch((e) => setError(errMsg(e))); }, []);
  useEffect(load, [load]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!events) return <PageLoader />;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">My events</h1>
        <Link to="/app/events/new" className="btn btn-primary"><Plus size={16} /> New event</Link></div>
      {events.length === 0 ? <EmptyState title="No events yet" hint="Create an event, build its landing page and publish it." /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <Link key={e.id} to={`/app/events/${e.id}`} className="card transition hover:shadow-md">
              <div className="mb-2 flex items-start justify-between gap-2"><h2 className="font-semibold leading-tight">{e.title}</h2><StatusBadge status={e.status} /></div>
              <p className="text-sm text-slate-500">{fmtDateTime(e.startAt)}</p>
              {e.venue && <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} /> {e.venue}</p>}
              <p className="mt-3 flex items-center gap-1 text-sm"><Users size={14} /> {e.registrationCount} registrations</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
