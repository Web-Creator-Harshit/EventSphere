import { Link, Outlet } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function PublicLayout() {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold text-indigo-600">EventSphere</Link>
          <div className="flex items-center gap-2">
            <button className="btn btn-ghost" onClick={toggle} aria-label="Toggle theme">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <Link to="/login" className="btn btn-secondary btn-sm">Organizer login</Link>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
