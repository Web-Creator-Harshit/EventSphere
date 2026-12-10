import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import PublicLayout from './layouts/PublicLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import EventCreatePage from './pages/EventCreatePage';
import EventManagePage from './pages/EventManagePage';
import EventPreviewPage from './pages/EventPreviewPage';
import SettingsPage from './pages/SettingsPage';
import PublicEventsPage from './pages/PublicEventsPage';
import PublicEventPage from './pages/PublicEventPage';
import ConfirmationPage from './pages/ConfirmationPage';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<PublicEventsPage />} />
        <Route path="/event/:slug" element={<PublicEventPage />} />
        <Route path="/registration/:number" element={<ConfirmationPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/app/events/:id/preview" element={<EventPreviewPage />} />
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="events/new" element={<EventCreatePage />} />
          <Route path="events/:id" element={<EventManagePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<div className="p-20 text-center"><h1 className="text-3xl font-bold">404</h1><p className="mt-2 text-slate-500">Page not found.</p><a className="mt-4 inline-block text-indigo-600 underline" href="/">Go home</a></div>} />
    </Routes>
  );
}
