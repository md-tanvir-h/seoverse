import { useEffect, useState } from 'react';
import { AppProvider } from '@/lib/app-context';
import { useAuth, ensureDemoAccount } from '@/lib/auth';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Overview from '@/pages/dash/Overview';
import Clients from '@/pages/dash/Clients';
import Keywords from '@/pages/dash/Keywords';
import Backlinks from '@/pages/dash/Backlinks';
import Audits from '@/pages/dash/Audits';
import Calendar from '@/pages/dash/Calendar';
import Tasks from '@/pages/dash/Tasks';
import Notes from '@/pages/dash/Notes';
import Finance from '@/pages/dash/Finance';
import DataIO from '@/pages/dash/DataIO';
import { useDash } from '@/pages/Dashboard';
import { Loader2 } from 'lucide-react';

function DashRouter() {
  const { page } = useDash();
  switch (page) {
    case 'clients': return <Clients />;
    case 'keywords': return <Keywords />;
    case 'backlinks': return <Backlinks />;
    case 'audits': return <Audits />;
    case 'calendar': return <Calendar />;
    case 'tasks': return <Tasks />;
    case 'notes': return <Notes />;
    case 'finance': return <Finance />;
    case 'data': return <DataIO />;
    default: return <Overview />;
  }
}

function Shell() {
  const { session, ready } = useAuth();
  const [view, setView] = useState<'landing' | 'login'>('landing');

  useEffect(() => { if (import.meta.env.VITE_MOCK !== 'true') ensureDemoAccount(); }, []);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  if (session) {
    return (
      <Dashboard>
        <DashRouter />
      </Dashboard>
    );
  }

  return view === 'landing'
    ? <Landing onEnter={() => setView('login')} />
    : <Login onSuccess={() => setView('landing')} />;
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
