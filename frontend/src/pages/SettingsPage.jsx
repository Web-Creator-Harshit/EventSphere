import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field, Spinner } from '../components/ui';
import ImageUpload from '../components/ImageUpload';
import { blankToNull } from '../utils/format';

export default function SettingsPage() {
  const { org, setOrg } = useAuth();
  const toast = useToast();
  const [logo, setLogo] = useState(org?.logoUrl || '');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: org?.name || '', phone: org?.phone || '', description: org?.description || '' },
  });

  const onSubmit = async (v) => {
    try {
      setOrg(await authApi.update({ name: v.name, phone: blankToNull(v.phone), description: blankToNull(v.description), logoUrl: blankToNull(logo) }));
      toast.success('Profile updated');
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Organization settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        <Field label="Email"><input className="input opacity-60" value={org?.email || ''} disabled readOnly /></Field>
        <Field label="Organization name" error={errors.name?.message}><input className="input" {...register('name', { required: 'Name is required' })} /></Field>
        <Field label="Phone"><input className="input" {...register('phone')} /></Field>
        <Field label="Description"><textarea className="input" rows={3} {...register('description')} /></Field>
        <ImageUpload label="Logo" value={logo} onChange={setLogo} />
        <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting && <Spinner />} Save changes</button>
      </form>
    </div>
  );
}
