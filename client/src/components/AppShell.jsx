import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { fetchItems } from '../api/campusApi.js';
import { usePortal } from '../context/PortalContext.jsx';
import { formatRelativeTime } from '../utils/formatters.js';
import RoleSwitchModal from './RoleSwitchModal.jsx';

function SidebarIcon({ name }) {
  switch (name) {
    case 'dashboard':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      );
    case 'lost':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case 'found':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
        </svg>
      );
    case 'browse':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'recovered':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </svg>
      );
    case 'saved':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    default:
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9.5 12 2 2 3.5-4" />
        </svg>
      );
  }
}

function AppShell({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const bellRef = useRef(null);

  const { role, isModerator, savedCount, setRoleModalOpen } = usePortal();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [recentUpdates, setRecentUpdates] = useState([]);
  const [updatesLoaded, setUpdatesLoaded] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setBellOpen(false);
      }
    }

    function handleOutsideClick(event) {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setBellOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
    setBellOpen(false);
  }, [location.pathname, location.search]);

  async function handleToggleBell() {
    const nextOpen = !bellOpen;
    setBellOpen(nextOpen);
    if (nextOpen && !updatesLoaded) {
      try {
        const data = await fetchItems({ limit: 5 });
        setRecentUpdates(data.items || []);
        setUpdatesLoaded(true);
      } catch {
        setRecentUpdates([]);
      }
    }
  }

  const currentParams = new URLSearchParams(location.search);
  const currentTypeParam = currentParams.get('type');
  const currentStatusParam = currentParams.get('status');

  const navItems = [
    {
      label: 'Dashboard',
      to: '/',
      icon: 'dashboard',
      active: location.pathname === '/',
    },
    {
      label: 'Report Lost',
      to: '/report?type=lost',
      icon: 'lost',
      active:
        location.pathname === '/report' &&
        (currentTypeParam === 'lost' || !currentTypeParam),
    },
    {
      label: 'Report Found',
      to: '/report?type=found',
      icon: 'found',
      active: location.pathname === '/report' && currentTypeParam === 'found',
    },
    {
      label: 'Browse Items',
      to: '/items',
      icon: 'browse',
      active:
        (location.pathname === '/items' && currentStatusParam !== 'recovered') ||
        location.pathname.startsWith('/items/'),
    },
    {
      label: 'Recovered Items',
      to: '/items?status=recovered',
      icon: 'recovered',
      active:
        location.pathname === '/items' && currentStatusParam === 'recovered',
    },
    {
      label: 'Saved Items',
      to: '/saved',
      icon: 'saved',
      badge: savedCount > 0 ? savedCount : null,
      active: location.pathname === '/saved',
    },
  ];

  const moderatorActive = location.pathname === '/moderator';

  function handleHeaderSearch(event) {
    event.preventDefault();
    const trimmed = headerQuery.trim();
    navigate(trimmed ? `/items?q=${encodeURIComponent(trimmed)}` : '/items');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#17153b] via-[#1c184c] to-[#231d5e] text-white">
      <div className="p-4">
        <Link to="/" className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-950/50">
            <svg
              className="h-5 w-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </span>
          <div>
            <p className="text-base font-bold leading-tight tracking-tight">
              Campus<span className="text-indigo-300">Find</span>
            </p>
            <p className="text-[11px] text-indigo-200/80">
              Campus Lost &amp; Found
            </p>
          </div>
        </Link>

        <nav className="mt-6 space-y-1.5" aria-label="Sidebar">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                item.active
                  ? 'bg-gradient-to-r from-[#5b4ef5] to-[#745bf7] text-white shadow-lg shadow-indigo-950/40'
                  : 'text-indigo-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <SidebarIcon name={item.icon} />
                <span>{item.label}</span>
              </span>
              {item.badge !== null && item.badge !== undefined && (
                <span className="rounded-full bg-indigo-500/80 px-2 py-0.5 text-[11px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}

          <div className="my-4 border-t border-white/10 pt-4">
            <Link
              to="/moderator"
              className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                moderatorActive
                  ? 'bg-gradient-to-r from-[#5b4ef5] to-[#745bf7] text-white shadow-lg shadow-indigo-950/40'
                  : 'text-indigo-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <SidebarIcon name="moderator" />
                <span>Moderator Inbox</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isModerator
                    ? 'bg-emerald-400/20 text-emerald-200'
                    : 'bg-white/10 text-indigo-200'
                }`}
              >
                {isModerator ? 'Unlocked' : 'Key'}
              </span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="px-4 pb-4">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-3">
          <svg
            viewBox="0 0 220 76"
            className="h-16 w-full text-indigo-300/40"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="20" y="34" width="38" height="42" rx="2" opacity="0.6" />
            <rect x="64" y="18" width="92" height="58" rx="3" opacity="0.85" />
            <polygon points="110,4 58,20 162,20" opacity="0.95" />
            <rect x="162" y="34" width="38" height="42" rx="2" opacity="0.6" />
            <rect x="102" y="52" width="16" height="24" rx="1" fill="#1b1749" />
            <rect x="76" y="30" width="12" height="14" rx="1" fill="#1b1749" />
            <rect x="96" y="30" width="12" height="14" rx="1" fill="#1b1749" />
            <rect x="112" y="30" width="12" height="14" rx="1" fill="#1b1749" />
            <rect x="132" y="30" width="12" height="14" rx="1" fill="#1b1749" />
          </svg>
          <p className="mt-1 text-center text-[11px] font-medium text-indigo-200/75">
            Central Campus Portal
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f5fb] text-slate-900">
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-64 max-w-[80vw] shrink-0 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 sm:inline-flex">
                <svg className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5" />
                </svg>
                <span>Campus Portal</span>
              </div>
            </div>

            <form
              onSubmit={handleHeaderSearch}
              className="relative max-w-md flex-1"
            >
              <label htmlFor="global-search" className="sr-only">
                Search items, location, or category
              </label>
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                id="global-search"
                type="search"
                value={headerQuery}
                onChange={(e) => setHeaderQuery(e.target.value)}
                placeholder="Search items, location, category..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block">
                Ctrl + K
              </kbd>
            </form>

            <div className="flex items-center gap-2">
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={handleToggleBell}
                  aria-label="View recent campus updates"
                  aria-expanded={bellOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  </svg>
                </button>

                {bellOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <p className="text-xs font-bold text-slate-900">
                        Latest MongoDB Reports
                      </p>
                      <Link
                        to="/items"
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        See all
                      </Link>
                    </div>
                    {recentUpdates.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No recent items found.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-1.5">
                        {recentUpdates.map((item) => (
                          <li key={item.id}>
                            <Link
                              to={`/items/${item.id}`}
                              className="flex items-center justify-between gap-2 rounded-lg p-2 text-xs hover:bg-slate-50"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-800">
                                  {item.title}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {item.type} &bull; {item.location}
                                </p>
                              </div>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {formatRelativeTime(item.createdAt)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  isModerator
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                    isModerator ? 'bg-emerald-600' : 'bg-indigo-600'
                  }`}
                >
                  {isModerator ? 'M' : 'S'}
                </span>
                <span className="hidden sm:inline capitalize">{role}</span>
                <svg className="h-3.5 w-3.5 opacity-60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>

      <RoleSwitchModal />
    </div>
  );
}

export default AppShell;
