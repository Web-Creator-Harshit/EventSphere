import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Field, Spinner } from '../ui';
import ImageUpload from '../ImageUpload';
import { blankToNull, toInputDateTime } from '../../utils/format';

const phone = z.string().refine((v) => !v || /^\+?[0-9\s-]{7,15}$/.test(v), 'Enter a valid phone number');
const schema = z.object({
  title: z.string().trim().min(1, 'Event name is required').max(200),
  slug: z.string().refine((v) => !v || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), 'Use lowercase letters, numbers and hyphens'),
  category: z.string().max(80),
  mode: z.enum(['ONLINE', 'OFFLINE']),
  venue: z.string().max(300),
  startAt: z.string().min(1, 'Start date & time is required'),
  endAt: z.string().min(1, 'End date & time is required'),
  description: z.string().max(10000),
  organizerName: z.string().max(150),
  contactEmail: z.string().refine((v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Enter a valid email'),
  contactPhone: phone,
  registrationStart: z.string(),
  registrationEnd: z.string(),
  maxRegistrations: z.string().refine((v) => !v || (/^\d+$/.test(v) && Number(v) > 0), 'Enter a whole number above 0'),
}).superRefine((v, ctx) => {
  if (v.startAt && v.endAt && v.endAt < v.startAt) ctx.addIssue({ code: 'custom', path: ['endAt'], message: 'End must be after start' });
  if (v.registrationStart && v.registrationEnd && v.registrationEnd < v.registrationStart)
    ctx.addIssue({ code: 'custom', path: ['registrationEnd'], message: 'Must be after registration start' });
});

const CATEGORIES = ['Conference', 'Workshop', 'Hackathon', 'Meetup', 'Webinar', 'Fest', 'Seminar', 'Other'];

export default function EventDetailsForm({ event, onSubmit, submitLabel }) {
  const editing = !!event;
  const [banner, setBanner] = useState(event?.bannerUrl || '');
  const [logo, setLogo] = useState(event?.logoUrl || '');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: event?.title || '', slug: '', category: event?.category || '', mode: event?.mode || 'OFFLINE',
      venue: event?.venue || '', startAt: toInputDateTime(event?.startAt), endAt: toInputDateTime(event?.endAt),
      description: event?.description || '', organizerName: event?.organizerName || '',
      contactEmail: event?.contactEmail || '', contactPhone: event?.contactPhone || '',
      registrationStart: toInputDateTime(event?.registrationStart), registrationEnd: toInputDateTime(event?.registrationEnd),
      maxRegistrations: event?.maxRegistrations ? String(event.maxRegistrations) : '',
    },
  });

  const submit = (v) => onSubmit({
    title: v.title.trim(), slug: editing ? undefined : blankToNull(v.slug), category: blankToNull(v.category), mode: v.mode,
    venue: blankToNull(v.venue), startAt: v.startAt, endAt: v.endAt, description: blankToNull(v.description),
    organizerName: blankToNull(v.organizerName), contactEmail: blankToNull(v.contactEmail), contactPhone: blankToNull(v.contactPhone),
    bannerUrl: blankToNull(banner), logoUrl: blankToNull(logo),
    registrationStart: v.registrationStart || null, registrationEnd: v.registrationEnd || null,
    maxRegistrations: v.maxRegistrations ? Number(v.maxRegistrations) : null,
    // appearance settings are kept when editing details
    template: event?.template, themeColor: event?.themeColor, fontFamily: event?.fontFamily,
    heroHeading: event?.heroHeading, heroSubheading: event?.heroSubheading,
  });

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
      <section className="card space-y-4">
        <h2 className="font-semibold">Basic details</h2>
        <Field label="Event name" required error={errors.title?.message}><input className="input" {...register('title')} /></Field>
        {!editing && (
          <Field label="Public URL (optional)" error={errors.slug?.message} hint="e.g. techfest-2027 → /event/techfest-2027. Auto-generated if empty; cannot be changed later.">
            <input className="input" placeholder="techfest-2027" {...register('slug')} /></Field>)}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" error={errors.category?.message}>
            <input className="input" list="categories" {...register('category')} /><datalist id="categories">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist></Field>
          <Field label="Mode" error={errors.mode?.message}><select className="input" {...register('mode')}><option value="OFFLINE">Offline</option><option value="ONLINE">Online</option></select></Field>
        </div>
        <Field label="Venue / location (or meeting link)" error={errors.venue?.message}><input className="input" {...register('venue')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts" required error={errors.startAt?.message}><input type="datetime-local" className="input" {...register('startAt')} /></Field>
          <Field label="Ends" required error={errors.endAt?.message}><input type="datetime-local" className="input" {...register('endAt')} /></Field>
        </div>
        <Field label="Description" error={errors.description?.message}><textarea className="input" rows={5} {...register('description')} /></Field>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Organizer & contact</h2>
        <Field label="Organizer name" error={errors.organizerName?.message}><input className="input" {...register('organizerName')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contact email" error={errors.contactEmail?.message}><input className="input" type="email" {...register('contactEmail')} /></Field>
          <Field label="Contact phone" error={errors.contactPhone?.message}><input className="input" {...register('contactPhone')} /></Field>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Media</h2>
        <ImageUpload label="Event banner" value={banner} onChange={setBanner} />
        <ImageUpload label="Event logo" value={logo} onChange={setLogo} />
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Registration window & limit</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Opens" error={errors.registrationStart?.message}><input type="datetime-local" className="input" {...register('registrationStart')} /></Field>
          <Field label="Closes" error={errors.registrationEnd?.message}><input type="datetime-local" className="input" {...register('registrationEnd')} /></Field>
          <Field label="Max registrations" error={errors.maxRegistrations?.message} hint="Leave empty for no overall limit"><input className="input" inputMode="numeric" {...register('maxRegistrations')} /></Field>
        </div>
      </section>

      <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting && <Spinner />} {submitLabel}</button>
    </form>
  );
}
