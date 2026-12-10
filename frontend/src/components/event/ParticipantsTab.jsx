import { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { EmptyState, ErrorBox, Modal, PageLoader, Spinner } from '../ui';
import { fmtDateTime } from '../../utils/format';

export default function ParticipantsTab({ eventId }) {
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [f, setF] = useState({ q: '', ticketId: '', from: '', to: '' });
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => { eventApi.tickets(eventId).then(setTickets).catch(() => {}); }, [eventId]);
  useEffect(() => { const t = setTimeout(() => setQ(f.q), 300); return () => clearTimeout(t); }, [f.q]);

  const params = { q: q || undefined, ticketId: f.ticketId || undefined, from: f.from || undefined, to: f.to || undefined };
  const key = JSON.stringify(params);
  useEffect(() => {
    setError('');
    eventApi.participants(eventId, params).then(setRows).catch((e) => setError(errMsg(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, key]);

  const exportCsv = async () => {
    setExporting(true);
    try { await eventApi.exportCsv(eventId, params); } catch (e) { toast.error(errMsg(e, 'Export failed')); } finally { setExporting(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input className="input pl-9" placeholder="Search name, email, phone…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} aria-label="Search participants" /></div>
        <select className="input w-auto" value={f.ticketId} onChange={(e) => setF({ ...f, ticketId: e.target.value })} aria-label="Filter by ticket"><option value="">All tickets</option>{tickets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <input type="date" className="input w-auto" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} aria-label="From date" />
        <input type="date" className="input w-auto" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} aria-label="To date" />
        <button className="btn btn-secondary" onClick={exportCsv} disabled={exporting || !rows?.length}>{exporting ? <Spinner /> : <Download size={16} />} Export CSV</button>
      </div>
      {error ? <ErrorBox message={error} /> : !rows ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No participants found" hint="Registrations will appear here as visitors sign up." /> : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800"><tr><th className="p-3">Reg. no.</th><th>Name</th><th>Email</th><th>Phone</th><th>Ticket</th><th>Registered</th></tr></thead>
            <tbody>{rows.map((p) => (
              <tr key={p.id} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800" onClick={() => setSelected(p)}>
                <td className="p-3 font-mono text-xs">{p.registrationNumber}</td><td>{p.name}</td><td>{p.email}</td><td>{p.phone || '—'}</td><td>{p.ticketName}</td><td>{fmtDateTime(p.registeredAt)}</td></tr>))}</tbody>
          </table>
        </div>)}
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {[['Registration no.', selected.registrationNumber], ['Email', selected.email], ['Phone', selected.phone || '—'], ['Ticket', selected.ticketName], ['Registered', fmtDateTime(selected.registeredAt)],
              ...selected.answers.map((a) => [a.label, a.value])].map(([k, v], i) => <div key={i} className="flex justify-between gap-4 py-2"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
        </Modal>)}
    </div>
  );
}
