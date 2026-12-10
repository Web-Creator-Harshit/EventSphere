import { Loader2, Inbox, X } from 'lucide-react';
import { STATUS_STYLES } from '../utils/format';

export const Spinner = ({ className = '' }) => <Loader2 className={`animate-spin ${className}`} size={18} aria-label="Loading" />;

export const PageLoader = () => (
  <div className="flex items-center justify-center py-20 text-slate-500"><Spinner className="mr-2" /> Loading…</div>
);

export const EmptyState = ({ title, hint, action }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
    <Inbox className="mb-3 text-slate-400" size={36} />
    <p className="font-medium">{title}</p>
    {hint && <p className="mt-1 max-w-sm text-sm text-slate-500">{hint}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorBox = ({ message, onRetry }) => (
  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
    {message} {onRetry && <button className="ml-2 underline" onClick={onRetry}>Retry</button>}
  </div>
);

export const StatusBadge = ({ status }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || ''}`}>{status}</span>
);

export const Field = ({ label, error, hint, children, required }) => (
  <div>
    {label && <label className="label">{label}{required && <span className="text-red-500"> *</span>}</label>}
    {children}
    {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    {error && <p className="err" role="alert">{error}</p>}
  </div>
);

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="card max-h-[90vh] w-full max-w-md overflow-y-auto">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const ConfirmDialog = ({ title, message, confirmLabel = 'Confirm', danger, busy, onConfirm, onCancel }) => (
  <Modal title={title} onClose={onCancel}>
    <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
    <div className="mt-5 flex justify-end gap-2">
      <button className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
      <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
        {busy && <Spinner />} {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const StatCard = ({ icon: Icon, label, value }) => (
  <div className="card flex items-center gap-4">
    <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300"><Icon size={22} /></div>
    <div><p className="text-2xl font-bold">{value}</p><p className="text-sm text-slate-500">{label}</p></div>
  </div>
);
