import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { authApi, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/ui';
import { useState } from 'react';

const schema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const { org, signIn } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  if (org) return <Navigate to="/app" replace />;

  const onSubmit = async (v) => {
    setError('');
    try {
      const res = await authApi.login(v);
      signIn(res.token, res.organization);
      navigate('/app');
    } catch (e) {
      setError(errMsg(e, 'Login failed'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-sm space-y-4" noValidate>
        <div className="text-center">
          <Link to="/" className="text-xl font-bold text-indigo-600">EventSphere</Link>
          <h1 className="mt-2 text-lg font-semibold">Organizer login</h1>
        </div>
        {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300" role="alert">{error}</div>}
        <Field label="Email" error={errors.email?.message}><input className="input" type="email" autoComplete="email" {...register('email')} /></Field>
        <Field label="Password" error={errors.password?.message}><input className="input" type="password" autoComplete="current-password" {...register('password')} /></Field>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting && <Spinner />} Log in</button>
        <p className="text-center text-sm text-slate-500">New organization? <Link className="text-indigo-600 underline" to="/signup">Sign up</Link></p>
      </form>
    </div>
  );
}
