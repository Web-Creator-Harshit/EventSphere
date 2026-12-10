import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventApi, errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ErrorBox, PageLoader, StatusBadge } from '../components/ui';
import EventDetailsForm from '../components/event/EventDetailsForm';
import OverviewTab from '../components/event/OverviewTab';
import LandingTab from '../components/event/LandingTab';
import FormBuilder from '../components/event/FormBuilder';
import TicketsTab from '../components/event/TicketsTab';
import ParticipantsTab from '../components/event/ParticipantsTab';

const TABS = [['overview', 'Overview'], ['details', 'Details'], ['landing', 'Landing page'], ['form', 'Registration form'], ['tickets', 'Tickets'], ['participants', 'Participants']];

export default function EventManagePage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const toast = useToast();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { setError(''); eventApi.get(id).then(setEvent).catch((e) => setError(e.response?.status === 404 ? 'Event not found.' : errMsg(e))); }, [id]);
  useEffect(load, [load]);
  const goTab = (t) => setParams({ tab: t });

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!event) return <PageLoader />;

  const saveDetails = async (payload) => {
    try { setEvent(await eventApi.update(id, payload)); toast.success('Event updated'); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <Link to="/app/events" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:underline"><ArrowLeft size={14} /> All events</Link>
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{event.title}</h1><StatusBadge status={event.status} /></div>
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => goTab(k)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${tab === k ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>{l}</button>))}
      </div>
      <div>
        {tab === 'overview' && <OverviewTab event={event} onEventChange={setEvent} goTab={goTab} />}
        {tab === 'details' && <div className="max-w-3xl"><EventDetailsForm event={event} onSubmit={saveDetails} submitLabel="Save changes" /></div>}
        {tab === 'landing' && <LandingTab event={event} onEventChange={setEvent} />}
        {tab === 'form' && <FormBuilder eventId={id} />}
        {tab === 'tickets' && <TicketsTab eventId={id} />}
        {tab === 'participants' && <ParticipantsTab eventId={id} />}
      </div>
    </div>
  );
}
