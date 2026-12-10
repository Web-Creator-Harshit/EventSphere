import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog, EmptyState, ErrorBox, Modal, PageLoader, Spinner } from '../ui';

function TicketForm({ ticket, onSave, onClose }) {
  const [f, setF] = useState({ name: ticket?.name || '', description: ticket?.description || '', price: ticket?.price ?? 0, totalQuantity: ticket?.totalQuantity || 50 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!f.name.trim()) return setErr('Name is required');
    if (!Number.isInteger(Number(f.totalQuantity)) || Number(f.totalQuantity) < 1) return setErr('Quantity must be a whole number of at least 1');
    if (Number(f.price) < 0 || Number.isNaN(Number(f.price))) return setErr('Price cannot be negative');
    setBusy(true);
    try { await onSave({ name: f.name.trim(), description: f.description.trim() || null, price: Number(f.price), totalQuantity: Number(f.totalQuantity) }); }
    catch (ex) { setErr(errMsg(ex)); setBusy(false); }
  };
  return (
    <Modal title={ticket ? 'Edit ticket category' : 'New ticket category'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {err && <p className="err" role="alert">{err}</p>}
        <div><label className="label">Name</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="General, Student Pass, VIP…" /></div>
        <div><label className="label">Description</label><input className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Quantity</label><input className="input" inputMode="numeric" value={f.totalQuantity} onChange={(e) => setF({ ...f, totalQuantity: e.target.value })} /></div>
          <div><label className="label">Price (₹, 0 = free)</label><input className="input" inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
        </div>
        <div className="flex justify-end gap-2"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Save</button></div>
      </form>
    </Modal>
  );
}

export default function TicketsTab({ eventId }) {
  const toast = useToast();
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined);   // undefined = closed, null = new
  const [deleting, setDeleting] = useState(null);
  const load = useCallback(() => eventApi.tickets(eventId).then(setTickets).catch((e) => setError(errMsg(e))), [eventId]);
  useEffect(() => { load(); }, [load]);

  if (error) return <ErrorBox message={error} onRetry={() => { setError(''); load(); }} />;
  if (!tickets) return <PageLoader />;

  const save = async (body) => {
    if (editing) await eventApi.updateTicket(eventId, editing.id, body); else await eventApi.createTicket(eventId, body);
    toast.success('Ticket category saved'); setEditing(undefined); load();
  };
  const remove = async () => {
    try { await eventApi.deleteTicket(eventId, deleting.id); toast.success('Ticket category deleted'); setDeleting(null); load(); }
    catch (e) { toast.error(errMsg(e)); setDeleting(null); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Ticket categories</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing(null)}><Plus size={14} /> Add category</button></div>
      {tickets.length === 0 ? <EmptyState title="No ticket categories" hint="Visitors cannot register until you add at least one." /> : (
        <div className="grid gap-3 md:grid-cols-2">{tickets.map((t) => (
          <div key={t.id} className="card">
            <div className="flex items-start justify-between"><div><p className="font-semibold">{t.name}</p>{t.description && <p className="text-sm text-slate-500">{t.description}</p>}</div>
              <div className="flex gap-1"><button className="btn btn-ghost btn-sm" onClick={() => setEditing(t)} aria-label="Edit"><Pencil size={14} /></button>
                <button className="btn btn-ghost btn-sm text-red-600" onClick={() => setDeleting(t)} aria-label="Delete"><Trash2 size={14} /></button></div></div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm"><div><p className="font-bold">{t.totalQuantity}</p><p className="text-xs text-slate-500">Total</p></div>
              <div><p className="font-bold">{t.registeredCount}</p><p className="text-xs text-slate-500">Registered</p></div>
              <div><p className="font-bold">{t.remainingQuantity}</p><p className="text-xs text-slate-500">Remaining</p></div></div>
          </div>))}</div>)}
      {editing !== undefined && <TicketForm ticket={editing} onSave={save} onClose={() => setEditing(undefined)} />}
      {deleting && <ConfirmDialog danger title="Delete ticket category?" message={`"${deleting.name}" will be removed. Categories with registrations cannot be deleted.`} confirmLabel="Delete" onConfirm={remove} onCancel={() => setDeleting(null)} />}
    </div>
  );
}
