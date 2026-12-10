import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi, errMsg, fieldErrors, uploadImage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';
import { blankToNull } from '../utils/format';

const schema = z.object({
  name: z.string().trim().min(1, 'Organization name is required').max(150),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().refine((v) => !v || /^\+?[0-9\s-]{7,15}$/.test(v), 'Enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  description: z.string().max(2000),
});

export default function SignupPage() {
  const { org, signIn } = useAuth();
  const navigate = useNavigate();
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState('');
  const { register, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', phone: '', password: '', description: '' } });

  if (org) return <Navigate to="/app" replace />;

  const onSubmit = async (v) => {
    setError('');
    try {
      const res = await authApi.signup({ ...v, phone: blankToNull(v.phone), description: blankToNull(v.description) });
      signIn(res.token, res.organization);
      if (logo) {   // logo upload needs the fresh token, so it happens right after sign-up
        try {
          const url = await uploadImage(logo);
          const updated = await authApi.update({ name: res.organization.name, phone: res.organization.phone, description: res.organization.description, logoUrl: url });
          signIn(res.token, updated);
        } catch { /* logo can be added later in Settings */ }
      }
      navigate('/app');
    } catch (e) {
      const fe = fieldErrors(e);
      Object.entries(fe).forEach(([k, m]) => setFieldError(k, { message: m }));
      setError(errMsg(e, 'Sign-up failed'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-lg space-y-4" noValidate>
        <div className="text-center">
          <Link to="/" className="text-xl font-bold text-indigo-600">EventSphere</Link>
          <h1 className="mt-2 text-lg font-semibold">Create your organization</h1>
        </div>
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">{error}</div>}
        <Field label="Organization name" required error={errors.name?.message}><input className="input" {...register('name')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" required error={errors.email?.message}><input className="input" type="email" autoComplete="email" {...register('email')} /></Field>
          <Field label="Phone" error={errors.phone?.message}><input className="input" type="tel" {...register('phone')} /></Field>
        </div>
        <Field label="Password" required error={errors.password?.message} hint="At least 8 characters"><input className="input" type="password" autoComplete="new-password" {...register('password')} /></Field>
        <Field label="Description" error={errors.description?.message}><textarea className="input" rows={3} {...register('description')} /></Field>
        <Field label="Logo (optional, max 2 MB)">
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="input" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
        </Field>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting && <Spinner />} Create account</button>
        <p className="text-center text-sm text-slate-500">Already registered? <Link className="text-indigo-600 underline" to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
