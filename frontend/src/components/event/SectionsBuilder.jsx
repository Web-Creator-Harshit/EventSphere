import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner } from '../ui';

const TYPES = [
  ['ABOUT', 'About the Event'], ['HIGHLIGHTS', 'Highlights'], ['SCHEDULE', 'Event Schedule'], ['SPEAKERS', 'Speakers / Guests'],
  ['SPONSORS', 'Sponsors'], ['VENUE', 'Venue Details'], ['FAQ', 'FAQs'], ['CONTACT', 'Contact Information'], ['CUSTOM', 'Custom section'],
];
const ITEM_META = {
  SCHEDULE: { t: 'Session', s: 'Time', x: 'Details' }, SPEAKERS: { t: 'Name', s: 'Role / company', x: 'Bio' },
  SPONSORS: { t: 'Sponsor', s: 'Tier / website', x: 'About' }, FAQ: { t: 'Question', s: null, x: 'Answer' },
  HIGHLIGHTS: { t: 'Heading', s: null, x: 'Text' },
};

export default function SectionsBuilder({ eventId, initial, onSaved }) {
  const toast = useToast();
  const [sections, setSections] = useState(initial.map((s) => ({ ...s, items: s.items || [], content: s.content || '' })));
  const [saving, setSaving] = useState(false);

  const patch = (i, p) => setSections((l) => l.map((s, idx) => (idx === i ? { ...s, ...p } : s)));
  const move = (i, d) => setSections((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const add = (type) => { const label = TYPES.find((t) => t[0] === type)[1]; setSections((l) => [...l, { type, title: label, content: '', items: [], enabled: true }]); };
  const patchItem = (i, k, p) => patch(i, { items: sections[i].items.map((it, idx) => (idx === k ? { ...it, ...p } : it)) });

  const save = async () => {
    setSaving(true);
    try {
      const saved = await eventApi.saveSections(eventId, sections.map((s) => ({
        id: s.id, type: s.type, title: s.title, content: s.content || null, enabled: s.enabled,
        items: (s.items || []).filter((it) => it.title || it.text),
      })));
      setSections(saved.map((s) => ({ ...s, items: s.items || [], content: s.content || '' })));
      toast.success('Sections saved'); onSaved?.();
    } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-3">
      {sections.map((s, i) => {
        const meta = ITEM_META[s.type];
        return (
          <div key={s.id || `new-${i}`} className="card space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input className="input flex-1" value={s.title} onChange={(e) => patch(i, { title: e.target.value })} aria-label="Section title" />
              <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={s.enabled} onChange={(e) => patch(i, { enabled: e.target.checked })} /> Show</label>
              <button className="btn btn-ghost btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>
              <button className="btn btn-ghost btn-sm" onClick={() => move(i, 1)} disabled={i === sections.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
              <button className="btn btn-ghost btn-sm text-red-600" onClick={() => setSections((l) => l.filter((_, idx) => idx !== i))} aria-label="Remove section"><Trash2 size={14} /></button>
            </div>
            <p className="text-xs text-slate-500">{TYPES.find((t) => t[0] === s.type)?.[1]}</p>
            <textarea className="input" rows={3} placeholder="Text content (optional)" value={s.content} onChange={(e) => patch(i, { content: e.target.value })} />
            {meta && (
              <div className="space-y-2">
                {s.items.map((it, k) => (
                  <div key={k} className="grid gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700 sm:grid-cols-[1fr_1fr_2fr_auto]">
                    <input className="input" placeholder={meta.t} value={it.title || ''} onChange={(e) => patchItem(i, k, { title: e.target.value })} />
                    {meta.s ? <input className="input" placeholder={meta.s} value={it.subtitle || ''} onChange={(e) => patchItem(i, k, { subtitle: e.target.value })} /> : <span />}
                    <input className="input" placeholder={meta.x} value={it.text || ''} onChange={(e) => patchItem(i, k, { text: e.target.value })} />
                    <button className="btn btn-ghost btn-sm text-red-600" onClick={() => patch(i, { items: s.items.filter((_, idx) => idx !== k) })} aria-label="Remove item"><Trash2 size={14} /></button>
                  </div>
                ))}
                <button className="btn btn-secondary btn-sm" onClick={() => patch(i, { items: [...s.items, { title: '', subtitle: '', text: '' }] })}><Plus size={14} /> Add {meta.t.toLowerCase()}</button>
              </div>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-2">
        <select className="input w-auto" value="" onChange={(e) => e.target.value && add(e.target.value)} aria-label="Add section">
          <option value="">+ Add section…</option>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button className="btn btn-primary" onClick={save} disabled={saving}>{saving && <Spinner />} Save sections</button>
      </div>
    </div>
  );
}
