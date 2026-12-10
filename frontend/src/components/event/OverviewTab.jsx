import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Circle, Copy, ExternalLink, Eye, Trash2 } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog, ErrorBox, PageLoader, Spinner, StatCard } from '../ui';
import { Armchair, Users } from 'lucide-react';

export default function OverviewTab({ event, onEventChange, goTab }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [fields, setFields] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [confirm, setConfirm] = useState(null);
  const publicUrl = `${window.location.origin}/event/${event.slug}`;

  useEffect(() => {
    Promise.all([eventApi.stats(event.id), eventApi.formFields(event.id)]).then(([s, f]) => { setStats(s); setFields(f); }).catch((e) => setError(errMsg(e)));
  }, [event.id, event.status]);

  const run = async (name, fn, okMsg) => {
    setBusy(name);
    try { const r = await fn(); if (r) onEventChange(r); if (okMsg) toast.success(okMsg); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(''); setConfirm(null); }
  };
  const del = async () => {
    setBusy('delete');
    try { await eventApi.remove(event.id, event.registrationCount > 0); toast.success('Event deleted'); navigate('/app/events'); }
    catch (e) { toast.error(errMsg(e)); setBusy(''); setConfirm(null); }
  };

  if (error) return <ErrorBox message={error} />;
  if (!stats) return <PageLoader />;
  const checklist = [
    ['Event details added', true, 'details'], ['At least one ticket category', stats.perTicket.length > 0, 'tickets'],
    ['Landing page sections reviewed', true, 'landing'], ['Extra form fields (optional)', (fields || []).length > 0, 'form'],
  ];

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-2">
        {event.status !== 'PUBLISHED' && <button className="btn btn-primary" disabled={!!busy} onClick={() => run('publish', () => eventApi.publish(event.id), 'Event published')}>{busy === 'publish' && <Spinner />} Publish</button>}
        {event.status === 'PUBLISHED' && <>
          <button className="btn btn-secondary" disabled={!!busy} onClick={() => run('unpublish', () => eventApi.unpublish(event.id), 'Event unpublished')}>Unpublish</button>
          <button className="btn btn-secondary" disabled={!!busy} onClick={() => setConfirm('close')}>Close registrations</button></>}
        <Link to={`/app/events/${event.id}/preview`} target="_blank" className="btn btn-secondary"><Eye size={16} /> Preview</Link>
        {event.status !== 'DRAFT' && <>
          <a href={publicUrl} target="_blank" rel="noreferrer" className="btn btn-secondary"><ExternalLink size={16} /> Open public page</a>
          <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(publicUrl).then(() => toast.success('Link copied'))}><Copy size={16} /> Copy link</button></>}
        <button className="btn btn-danger ml-auto" onClick={() => setConfirm('delete')}><Trash2 size={16} /> Delete</button>
      </div>
      <p className="text-sm text-slate-500">Public URL: <span className="font-mono">{publicUrl}</span> {event.status === 'DRAFT' && '(visible after publishing)'}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={Users} label="Total registrations" value={stats.totalRegistrations} />
        <StatCard icon={Armchair} label="Seats remaining" value={stats.seatsRemaining} />
      </div>
      <div className="card"><h3 className="mb-2 font-semibold">Setup checklist</h3>
        <ul className="space-y-1 text-sm">{checklist.map(([l, ok, tab]) => (
          <li key={l}><button className="flex items-center gap-2 hover:underline" onClick={() => goTab(tab)}>{ok ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-slate-400" />} {l}</button></li>))}</ul></div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card"><h3 className="mb-2 font-semibold">Registrations per ticket</h3>
          {stats.perTicket.length === 0 ? <p className="text-sm text-slate-500">No ticket categories yet.</p> : (
            <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.perTicket}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="registered" name="Registered" fill="#4f46e5" radius={[4, 4, 0, 0]} /><Bar dataKey="remainingQuantity" name="Remaining" fill="#94a3b8" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>)}</div>
        <div className="card"><h3 className="mb-2 font-semibold">Registrations over time</h3>
          {stats.overTime.length === 0 ? <p className="text-sm text-slate-500">No registrations yet.</p> : (
            <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={stats.overTime}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} /><XAxis dataKey="date" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} /><Tooltip />
              <Line type="monotone" dataKey="count" name="Registrations" stroke="#4f46e5" strokeWidth={2} /></LineChart></ResponsiveContainer></div>)}</div>
      </div>

      {confirm === 'close' && <ConfirmDialog title="Close registrations?" message="Visitors will no longer be able to register. You can reopen by publishing again." confirmLabel="Close" busy={!!busy} onConfirm={() => run('close', () => eventApi.close(event.id), 'Registrations closed')} onCancel={() => setConfirm(null)} />}
      {confirm === 'delete' && <ConfirmDialog danger title="Delete this event?" message={event.registrationCount > 0 ? `This permanently deletes the event and its ${event.registrationCount} registration(s).` : 'This permanently deletes the event.'} confirmLabel="Delete" busy={busy === 'delete'} onConfirm={del} onCancel={() => setConfirm(null)} />}
    </div>
  );
}
