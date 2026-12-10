import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarCheck, CalendarDays, Plus, Ticket, Users } from 'lucide-react';
import { eventApi, errMsg } from '../services/api';
import { EmptyState, ErrorBox, PageLoader, StatCard, StatusBadge } from '../components/ui';
import { fmtDateTime } from '../utils/format';

function EventRow({ e }) {
  return (
    <Link to={`/app/events/${e.id}`} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
      <div className="min-w-0"><p className="truncate text-sm font-medium">{e.title}</p><p className="text-xs text-slate-500">{fmtDateTime(e.startAt)}</p></div>
      <div className="flex shrink-0 items-center gap-2"><span className="text-xs text-slate-500">{e.registrationCount} reg.</span><StatusBadge status={e.status} /></div>
    </Link>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { setError(''); eventApi.dashboard().then(setData).catch((e) => setError(errMsg(e))); }, []);
  useEffect(load, [load]);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link to="/app/events/new" className="btn btn-primary"><Plus size={16} /> Create event</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total events" value={data.totalEvents} />
        <StatCard icon={CalendarCheck} label="Active (published)" value={data.publishedEvents} />
        <StatCard icon={Users} label="Total registrations" value={data.totalRegistrations} />
        <StatCard icon={Ticket} label="Upcoming events" value={data.upcomingEvents} />
      </div>

      {data.totalEvents === 0 ? (
        <EmptyState title="No events yet" hint="Create your first event to start collecting registrations." action={<Link to="/app/events/new" className="btn btn-primary">Create event</Link>} />
      ) : (
        <>
          <div className="card">
            <h2 className="mb-3 font-semibold">Registrations per event</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.registrationsPerEvent.map((e) => ({ name: e.title.length > 18 ? e.title.slice(0, 18) + '…' : e.title, registrations: e.registrations }))}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="registrations" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card"><h2 className="mb-2 font-semibold">Upcoming events</h2>
              {data.upcoming.length ? data.upcoming.slice(0, 5).map((e) => <EventRow key={e.id} e={e} />) : <p className="text-sm text-slate-500">No upcoming events.</p>}</div>
            <div className="card"><h2 className="mb-2 font-semibold">Past events</h2>
              {data.past.length ? data.past.slice(0, 5).map((e) => <EventRow key={e.id} e={e} />) : <p className="text-sm text-slate-500">No past events.</p>}</div>
          </div>
          <div className="card">
            <h2 className="mb-2 font-semibold">Recent registrations</h2>
            {data.recentRegistrations.length === 0 ? <p className="text-sm text-slate-500">No registrations yet.</p> : (
              <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-500"><tr><th className="py-2">Name</th><th>Event</th><th>Reg. no.</th><th>When</th></tr></thead>
                <tbody>{data.recentRegistrations.map((r) => (
                  <tr key={r.registrationNumber} className="border-t border-slate-100 dark:border-slate-800"><td className="py-2">{r.participantName}</td><td>{r.eventTitle}</td><td className="font-mono text-xs">{r.registrationNumber}</td><td>{fmtDateTime(r.registeredAt)}</td></tr>))}</tbody>
              </table></div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
