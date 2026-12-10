import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { eventApi, errMsg } from '../services/api';
import { ErrorBox, PageLoader } from '../components/ui';
import LandingPage from '../components/LandingPage';

export default function EventPreviewPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { eventApi.preview(id).then(setData).catch((e) => setError(errMsg(e))); }, [id]);
  if (error) return <div className="p-6"><ErrorBox message={error} /></div>;
  if (!data) return <PageLoader />;
  return (
    <div>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-slate-900 px-4 py-2 text-sm text-white">
        <span>Preview mode — visitors cannot see this until you publish. Registration is disabled here.</span>
        <Link to={`/app/events/${id}?tab=landing`} className="btn btn-secondary btn-sm"><ArrowLeft size={14} /> Back to editor</Link>
      </div>
      <LandingPage event={data} preview />
    </div>
  );
}
