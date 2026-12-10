import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { eventApi, errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ErrorBox, Field, PageLoader, Spinner } from '../ui';
import ImageUpload from '../ImageUpload';
import SectionsBuilder from './SectionsBuilder';
import { blankToNull, toEventRequest } from '../../utils/format';

const FONTS = ['Inter', 'Poppins', 'Merriweather', 'Space Grotesk'];

export default function LandingTab({ event, onEventChange }) {
  const toast = useToast();
  const [sections, setSections] = useState(null);
  const [error, setError] = useState('');
  const [ap, setAp] = useState({
    template: event.template, themeColor: event.themeColor, fontFamily: event.fontFamily,
    heroHeading: event.heroHeading || '', heroSubheading: event.heroSubheading || '', bannerUrl: event.bannerUrl || '',
  });
  const [saving, setSaving] = useState(false);
  useEffect(() => { eventApi.sections(event.id).then(setSections).catch((e) => setError(errMsg(e))); }, [event.id]);

  const saveAppearance = async () => {
    setSaving(true);
    try {
      const updated = await eventApi.update(event.id, { ...toEventRequest(event), template: ap.template, themeColor: ap.themeColor, fontFamily: ap.fontFamily,
        heroHeading: blankToNull(ap.heroHeading), heroSubheading: blankToNull(ap.heroSubheading), bannerUrl: blankToNull(ap.bannerUrl) });
      onEventChange(updated); toast.success('Appearance saved');
    } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Landing page</h2>
        <Link to={`/app/events/${event.id}/preview`} target="_blank" className="btn btn-secondary btn-sm"><Eye size={14} /> Preview</Link></div>
      <section className="card space-y-4">
        <h3 className="font-semibold">Appearance</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Layout"><select className="input" value={ap.template} onChange={(e) => setAp({ ...ap, template: e.target.value })}><option value="MODERN">Modern (banner hero)</option><option value="MINIMAL">Minimal</option></select></Field>
          <Field label="Theme colour"><input type="color" className="h-10 w-full cursor-pointer rounded-lg border border-slate-300" value={ap.themeColor} onChange={(e) => setAp({ ...ap, themeColor: e.target.value })} /></Field>
          <Field label="Font"><select className="input" value={ap.fontFamily} onChange={(e) => setAp({ ...ap, fontFamily: e.target.value })}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></Field>
        </div>
        <Field label="Page heading (defaults to event name)"><input className="input" value={ap.heroHeading} onChange={(e) => setAp({ ...ap, heroHeading: e.target.value })} /></Field>
        <Field label="Sub-heading"><input className="input" value={ap.heroSubheading} onChange={(e) => setAp({ ...ap, heroSubheading: e.target.value })} /></Field>
        <ImageUpload label="Banner image" value={ap.bannerUrl} onChange={(v) => setAp({ ...ap, bannerUrl: v })} />
        <button className="btn btn-primary" onClick={saveAppearance} disabled={saving}>{saving && <Spinner />} Save appearance</button>
      </section>
      <section><h3 className="mb-2 font-semibold">Sections (add, remove, reorder)</h3>
        {error ? <ErrorBox message={error} /> : !sections ? <PageLoader /> : <SectionsBuilder eventId={event.id} initial={sections} />}</section>
    </div>
  );
}
