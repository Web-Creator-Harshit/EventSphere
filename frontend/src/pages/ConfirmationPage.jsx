import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { errMsg, publicApi } from '../services/api';
import { ErrorBox, PageLoader } from '../components/ui';
import { fmtDateTime } from '../utils/format';

export default function ConfirmationPage() {
  const { number } = useParams();
  const location = useLocation();
  const [reg, setReg] = useState(location.state || null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!reg) publicApi.registration(number).then(setReg).catch((e) => setError(e.response?.status === 404 ? 'Registration not found.' : errMsg(e)));
  }, [number, reg]);

  if (error) return <div className="mx-auto max-w-lg p-10"><ErrorBox message={error} /></div>;
  if (!reg) return <PageLoader />;
  const rows = [['Name', reg.participantName], ['Email', reg.participantEmail], ['Ticket', reg.ticketName], ['Event', reg.eventTitle],
    ['Starts', fmtDateTime(reg.eventStartAt)], ['Venue', reg.venue || '—'], ['Registered at', fmtDateTime(reg.registeredAt)]];
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <div className="card text-center">
        <CheckCircle2 className="mx-auto text-emerald-500" size={48} />
        <h1 className="mt-3 text-2xl font-bold">You're registered!</h1>
        <p className="mt-1 text-sm text-slate-500">A confirmation email is sent if the organizer enabled email.</p>
        <p className="mt-5 text-xs uppercase tracking-wide text-slate-500">Registration number</p>
        <p className="mt-1 select-all font-mono text-3xl font-bold tracking-wider text-indigo-600" data-testid="reg-number">{reg.registrationNumber}</p>
        <dl className="mt-6 divide-y divide-slate-100 text-left text-sm dark:divide-slate-800">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <div className="mt-6 flex justify-center gap-2">
          <button className="btn btn-secondary" onClick={() => window.print()}>Print</button>
          <Link to={`/event/${reg.eventSlug}`} className="btn btn-primary">Back to event</Link>
        </div>
      </div>
    </main>
  );
}
