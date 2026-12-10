import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errMsg, publicApi } from '../services/api';
import { ErrorBox, PageLoader } from '../components/ui';
import LandingPage from '../components/LandingPage';

export default function PublicEventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    setEvent(null); setError('');
    publicApi.event(slug).then((e) => { setEvent(e); document.title = `${e.title} · EventSphere`; })
      .catch((e) => setError(e.response?.status === 404 ? 'This event does not exist or is not published.' : errMsg(e)));
  }, [slug]);
  if (error) return <div className="mx-auto max-w-lg p-10 text-center"><ErrorBox message={error} /><Link to="/" className="mt-4 inline-block text-indigo-600 underline">Browse events</Link></div>;
  if (!event) return <PageLoader />;
  return <LandingPage event={event} />;
}
