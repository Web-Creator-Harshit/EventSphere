import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { assetUrl, errMsg, uploadImage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Spinner } from './ui';

/** Upload an image to the backend, or paste an external image URL. Requires login (upload endpoint is protected). */
export default function ImageUpload({ label, value, onChange, canUpload = true }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const pick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      toast.error(errMsg(err, 'Upload failed'));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = '';
    }
  };

  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-100 text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800">
          {value ? <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" /> : 'No image'}
        </div>
        <div className="flex-1 space-y-2">
          <input className="input" placeholder="Paste image URL…" value={value || ''} onChange={(e) => onChange(e.target.value)} />
          {canUpload && (
            <>
              <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={pick} />
              <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => ref.current?.click()}>
                {busy ? <Spinner /> : <Upload size={14} />} Upload (max 2 MB)
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
