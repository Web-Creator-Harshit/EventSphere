import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { EmptyState, ErrorBox, PageLoader, Spinner } from '../ui';
import { FIELD_TYPES, HAS_OPTIONS } from '../../utils/formSchema';

const PRESETS = [
  { label: 'College / University', fieldType: 'TEXT' }, { label: 'Course / Branch', fieldType: 'TEXT' },
  { label: 'Year of study', fieldType: 'DROPDOWN', options: ['1st year', '2nd year', '3rd year', '4th year', 'Other'] },
  { label: 'Company', fieldType: 'TEXT' }, { label: 'Designation', fieldType: 'TEXT' }, { label: 'Age', fieldType: 'NUMBER' },
  { label: 'Gender', fieldType: 'RADIO', options: ['Male', 'Female', 'Other', 'Prefer not to say'] }, { label: 'Address', fieldType: 'TEXTAREA' },
];
const toRow = (f) => ({ id: f.id, label: f.label, fieldType: f.fieldType, required: f.required, optionsText: (f.options || []).join('\n') });

export default function FormBuilder({ eventId }) {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { eventApi.formFields(eventId).then((f) => setRows(f.map(toRow))).catch((e) => setError(errMsg(e))); }, [eventId]);

  if (error) return <ErrorBox message={error} />;
  if (!rows) return <PageLoader />;

  const patch = (i, p) => setRows((l) => l.map((r, idx) => (idx === i ? { ...r, ...p } : r)));
  const move = (i, d) => setRows((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const addPreset = (p) => setRows((l) => [...l, { label: p.label, fieldType: p.fieldType, required: false, optionsText: (p.options || []).join('\n') }]);

  const save = async () => {
    for (const r of rows) {
      if (!r.label.trim()) return toast.error('Every field needs a label');
      if (HAS_OPTIONS.includes(r.fieldType) && !r.optionsText.split('\n').some((o) => o.trim())) return toast.error(`"${r.label}" needs at least one option`);
    }
    setSaving(true);
    try {
      const saved = await eventApi.saveFormFields(eventId, rows.map((r) => ({
        id: r.id, label: r.label.trim(), fieldType: r.fieldType, required: r.required,
        options: HAS_OPTIONS.includes(r.fieldType) ? r.optionsText.split('\n').map((o) => o.trim()).filter(Boolean) : [],
      })));
      setRows(saved.map(toRow)); toast.success('Registration form saved');
    } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div><h2 className="text-lg font-semibold">Registration form</h2>
        <p className="text-sm text-slate-500">Full name and email (and an optional phone number) are always collected. Add any extra fields below; the form appears automatically on the public page.</p></div>
      <div className="flex flex-wrap gap-2">{PRESETS.map((p) => (
        <button key={p.label} className="btn btn-secondary btn-sm" onClick={() => addPreset(p)} disabled={rows.some((r) => r.label === p.label)}><Plus size={12} /> {p.label}</button>))}</div>
      {rows.length === 0 && <EmptyState title="No extra fields" hint="Use the quick-add buttons or add a custom field." />}
      {rows.map((r, i) => (
        <div key={r.id || `n-${i}`} className="card space-y-3">
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr_auto_auto]">
            <input className="input" placeholder="Field label" value={r.label} onChange={(e) => patch(i, { label: e.target.value })} aria-label="Field label" />
            <select className="input" value={r.fieldType} onChange={(e) => patch(i, { fieldType: e.target.value })} aria-label="Field type">{FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={r.required} onChange={(e) => patch(i, { required: e.target.checked })} /> Required</label>
            <div className="flex gap-1">
              <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
              <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
              <button className="btn btn-ghost btn-sm text-red-600" onClick={() => setRows((l) => l.filter((_, idx) => idx !== i))} aria-label="Delete field"><Trash2 size={14} /></button>
            </div>
          </div>
          {HAS_OPTIONS.includes(r.fieldType) && (
            <textarea className="input" rows={3} placeholder="One option per line" value={r.optionsText} onChange={(e) => patch(i, { optionsText: e.target.value })} />)}
        </div>
      ))}
      <div className="flex gap-2">
        <button className="btn btn-secondary" onClick={() => setRows([...rows, { label: '', fieldType: 'TEXT', required: false, optionsText: '' }])}><Plus size={14} /> Custom field</button>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Spinner />} Save form</button>
      </div>
    </div>
  );
}
