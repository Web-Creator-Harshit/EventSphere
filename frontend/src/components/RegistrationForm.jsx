import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { errMsg, fieldErrors, publicApi } from '../services/api';
import { buildRegistrationSchema, defaultValues, toRegisterPayload } from '../utils/formSchema';

const Err = ({ msg }) => (msg ? <p className="mt-1 text-xs text-red-600" role="alert">{msg}</p> : null);

function DynamicField({ f, register, error }) {
  const name = `answers.${f.id}`;
  const id = `f-${f.id}`;
  let control;
  switch (f.fieldType) {
    case 'TEXTAREA': control = <textarea id={id} rows={3} className="landing-input" {...register(name)} />; break;
    case 'DROPDOWN':
      control = (<select id={id} className="landing-input" {...register(name)}><option value="">Select…</option>{f.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>);
      break;
    case 'RADIO':
      control = (<div className="flex flex-wrap gap-4">{f.options.map((o) => (
        <label key={o} className="flex items-center gap-2 text-sm"><input type="radio" value={o} {...register(name)} /> {o}</label>))}</div>);
      break;
    case 'CHECKBOX':
      control = (<div className="flex flex-wrap gap-4">{f.options.map((o) => (
        <label key={o} className="flex items-center gap-2 text-sm"><input type="checkbox" value={o} {...register(name)} /> {o}</label>))}</div>);
      break;
    default: {
      const type = { EMAIL: 'email', PHONE: 'tel', NUMBER: 'number', DATE: 'date' }[f.fieldType] || 'text';
      control = <input id={id} type={type} step={type === 'number' ? 'any' : undefined} className="landing-input" {...register(name)} />;
    }
  }
  return (
    <div>
      <label htmlFor={id} className="landing-label">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>
      {control}
      <Err msg={error?.message} />
    </div>
  );
}

export default function RegistrationForm({ event, color, preview }) {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const fields = event.formFields;
  const schema = useMemo(() => buildRegistrationSchema(fields), [fields]);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues(fields),
  });

  const open = event.registrationOpen && !preview;

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const res = await publicApi.register(event.slug, toRegisterPayload(values, fields));
      navigate(`/registration/${res.registrationNumber}`, { state: res });
    } catch (e) {
      const fe = fieldErrors(e);
      Object.entries(fe).forEach(([k, m]) => setError(['name', 'email', 'phone', 'ticketCategoryId'].includes(k) ? k : `answers.${k}`, { message: m }));
      setServerError(errMsg(e));
    }
  };

  return (
    <div>
      {preview && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Preview: this is how visitors will see the form. Submitting is disabled.</p>}
      {!event.registrationOpen && event.closedReason && (
        <p className="mb-4 rounded-lg bg-slate-100 p-3 text-sm font-medium text-slate-700" role="status">{event.closedReason}</p>
      )}
      {event.tickets.length === 0 ? (
        <p className="text-slate-600">Tickets are not available yet.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className={`space-y-5 ${open ? '' : 'pointer-events-none opacity-60'}`} noValidate>
          <fieldset disabled={!open}>
            <legend className="landing-label">Choose a ticket <span className="text-red-500">*</span></legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {event.tickets.map((t) => {
                const soldOut = t.remainingQuantity <= 0;
                return (
                  <label key={t.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${soldOut ? 'opacity-50' : 'hover:border-slate-400'}`}>
                    <input type="radio" value={t.id} disabled={soldOut} className="mt-1" {...register('ticketCategoryId')} />
                    <span>
                      <span className="block font-semibold">{t.name} <span className="text-sm font-normal text-slate-500">· {Number(t.price) > 0 ? `₹${t.price}` : 'Free'}</span></span>
                      {t.description && <span className="block text-sm text-slate-600">{t.description}</span>}
                      <span className="mt-1 block text-xs font-medium" style={{ color }}>{soldOut ? 'Sold out' : `${t.remainingQuantity} of ${t.totalQuantity} seats left`}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            <Err msg={errors.ticketCategoryId?.message} />
          </fieldset>

          <fieldset disabled={!open} className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="r-name" className="landing-label">Full name <span className="text-red-500">*</span></label>
              <input id="r-name" className="landing-input" autoComplete="name" {...register('name')} /><Err msg={errors.name?.message} /></div>
            <div><label htmlFor="r-email" className="landing-label">Email <span className="text-red-500">*</span></label>
              <input id="r-email" type="email" className="landing-input" autoComplete="email" {...register('email')} /><Err msg={errors.email?.message} /></div>
            <div><label htmlFor="r-phone" className="landing-label">Phone</label>
              <input id="r-phone" type="tel" className="landing-input" autoComplete="tel" {...register('phone')} /><Err msg={errors.phone?.message} /></div>
          </fieldset>

          <fieldset disabled={!open} className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.id} className={f.fieldType === 'TEXTAREA' || f.fieldType === 'CHECKBOX' || f.fieldType === 'RADIO' ? 'sm:col-span-2' : ''}>
                <DynamicField f={f} register={register} error={errors.answers?.[f.id]} />
              </div>
            ))}
          </fieldset>

          {serverError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{serverError}</p>}
          <button disabled={!open || isSubmitting} className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-white disabled:opacity-60" style={{ background: color }}>
            {isSubmitting && <Loader2 size={16} className="animate-spin" />} Complete registration
          </button>
        </form>
      )}
    </div>
  );
}
