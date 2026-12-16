import { useQueryClient } from '@tanstack/react-query';
import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { useMe } from '../api/queries';
import { Sidebar } from '../components/Sidebar';
import { clearToken, getToken } from '../lib/auth';

export function AppLayout() {
  const hasToken = getToken() !== null;
  const me = useMe(hasToken);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const qc = useQueryClient();

  // tutup drawer mobile saat pindah halaman
  useEffect(() => setDrawerOpen(false), [location.pathname]);

  if (!hasToken) return <Navigate to="/login" replace />;

  function logout() {
    clearToken();
    qc.clear();
    void navigate('/login', { replace: true });
  }

  return (
    <div className="flex h-dvh">
      {/* desktop */}
      <aside className="hidden w-60 shrink-0 border-r border-border md:block">
        <Sidebar user={me.data} onLogout={logout} />
      </aside>

      {/* mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-black/35"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-border">
            <Sidebar user={me.data} onLogout={logout} onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 flex h-12 items-center border-b border-border bg-bg px-3 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu"
            className="rounded p-1.5 text-muted hover:bg-hover"
          >
            <Menu size={18} />
          </button>
          <span className="ml-2 text-sm font-semibold">Todo</span>
        </div>
        <div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
