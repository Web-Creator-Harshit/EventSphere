import { useNavigate } from 'react-router-dom';
import { eventApi, errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import EventDetailsForm from '../components/event/EventDetailsForm';

export default function EventCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const create = async (payload) => {
    try {
      const ev = await eventApi.create(payload);
      toast.success('Event created. Next: build the landing page, form and tickets.');
      navigate(`/app/events/${ev.id}?tab=landing`);
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">Create event</h1>
      <p className="mb-4 text-sm text-slate-500">Step 1 of 4 — details. After saving you will build the landing page, registration form and tickets, then publish.</p>
      <EventDetailsForm onSubmit={create} submitLabel="Save & continue" />
    </div>
  );
}
