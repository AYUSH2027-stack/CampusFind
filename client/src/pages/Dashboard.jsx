import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchItems, fetchStats } from '../api/campusApi.js';
import ItemCard from '../components/ItemCard.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateMessage.jsx';
import { formatRelativeTime } from '../utils/formatters.js';

const STAT_CARDS = [
  {
    key: 'totalReports',
    label: 'Total Reports',
    to: '/items',
    iconBg: 'bg-violet-100 text-violet-600',
    icon: 'tag',
  },
  {
    key: 'openLost',
    label: 'Open Lost',
    to: '/items?type=lost&status=open',
    iconBg: 'bg-amber-100 text-amber-600',
    icon: 'clock',
  },
  {
    key: 'openFound',
    label: 'Open Found',
    to: '/items?type=found&status=open',
    iconBg: 'bg-sky-100 text-sky-600',
    icon: 'box',
  },
  {
    key: 'recovered',
    label: 'Recovered Items',
    to: '/items?status=recovered',
    iconBg: 'bg-emerald-100 text-emerald-600',
    icon: 'check',
  },
];

const ITEM_TABS = [
  { id: 'recent', label: 'Recent Items', type: '' },
  { id: 'lost', label: 'Lost Items', type: 'lost' },
  { id: 'found', label: 'Found Items', type: 'found' },
];

function StatIcon({ type }) {
  switch (type) {
    case 'tag':
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <path d="M7 7h.01" />
        </svg>
      );
    case 'clock':
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'box':
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
        </svg>
      );
    default:
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </svg>
      );
  }
}

function Dashboard() {
  const [stats, setStats] = useState({
    totalReports: 0,
    openLost: 0,
    openFound: 0,
    recovered: 0,
  });
  const [activeTab, setActiveTab] = useState('recent');
  const [tabItems, setTabItems] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [error, setError] = useState('');
  const [quickViewItem, setQuickViewItem] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, itemsData] = await Promise.all([
        fetchStats(),
        fetchItems({ limit: 6 }),
      ]);
      setStats(statsData);
      const list = itemsData.items || [];
      setTabItems(list);
      setRecentActivity(list.slice(0, 4));
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleTabSwitch(tab) {
    setActiveTab(tab.id);
    setTabLoading(true);
    try {
      const data = await fetchItems({
        type: tab.type || undefined,
        limit: 6,
      });
      setTabItems(data.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load tab items.');
    } finally {
      setTabLoading(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-6 xl:col-span-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#4a56e8] to-[#3b82f6] p-6 text-white shadow-sm sm:p-7">
          <div className="relative z-10 max-w-xl">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to CampusFind
            </h1>
            <p className="mt-2 text-sm text-indigo-100 sm:text-base">
              Find your lost items or help others by reporting found belongings
              within the campus community.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/report?type=lost"
                className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/30"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                Report Lost Item
              </Link>
              <Link
                to="/report?type=found"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-indigo-50"
              >
                <svg className="h-4 w-4 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                </svg>
                Report Found Item
              </Link>
            </div>
          </div>

          <svg
            viewBox="0 0 260 150"
            className="pointer-events-none absolute -bottom-2 right-2 hidden h-36 w-60 text-white/15 sm:block"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="20" y="62" width="52" height="88" rx="4" />
            <rect x="80" y="34" width="110" height="116" rx="4" />
            <polygon points="135,10 72,38 198,38" />
            <rect x="198" y="62" width="44" height="88" rx="4" />
            <rect x="122" y="104" width="26" height="46" rx="2" fill="#4338ca" opacity="0.5" />
            <rect x="94" y="54" width="16" height="18" rx="2" fill="#4338ca" opacity="0.4" />
            <rect x="122" y="54" width="16" height="18" rx="2" fill="#4338ca" opacity="0.4" />
            <rect x="150" y="54" width="16" height="18" rx="2" fill="#4338ca" opacity="0.4" />
          </svg>
        </section>

        {loading ? (
          <LoadingState message="Loading live campus statistics..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadDashboard} />
        ) : (
          <>
            <section
              aria-label="Live campus metrics"
              className="grid grid-cols-2 gap-3.5 sm:grid-cols-4"
            >
              {STAT_CARDS.map((card) => (
                <Link
                  key={card.key}
                  to={card.to}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${card.iconBg}`}
                  >
                    <StatIcon type={card.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold leading-none text-slate-900">
                      {stats[card.key] ?? 0}
                    </p>
                    <p className="mt-1 truncate text-xs font-medium text-slate-500">
                      {card.label}
                    </p>
                  </div>
                </Link>
              ))}
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-1" role="tablist">
                  {ITEM_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleTabSwitch(tab)}
                        className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                          isActive
                            ? 'border-b-2 border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <Link
                  to={
                    activeTab === 'lost'
                      ? '/items?type=lost'
                      : activeTab === 'found'
                        ? '/items?type=found'
                        : '/items'
                  }
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                >
                  View All &rarr;
                </Link>
              </div>

              <div className="mt-4">
                {tabLoading ? (
                  <LoadingState message="Loading reports..." />
                ) : tabItems.length === 0 ? (
                  <EmptyState
                    title="No reports in this view"
                    description="There are no matching items in MongoDB right now."
                    action={
                      <Link
                        to="/report"
                        className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Submit Report
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid gap-3.5 md:grid-cols-2">
                    {tabItems.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onQuickView={setQuickViewItem}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      <aside className="space-y-6 xl:col-span-4">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Quick Actions</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link
              to="/report?type=lost"
              className="rounded-xl bg-violet-50 p-3.5 transition hover:bg-violet-100/80"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                Report Lost
              </p>
              <p className="text-[11px] text-slate-600">You lost something?</p>
            </Link>

            <Link
              to="/report?type=found"
              className="rounded-xl bg-emerald-50 p-3.5 transition hover:bg-emerald-100/80"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                Report Found
              </p>
              <p className="text-[11px] text-slate-600">Found an item?</p>
            </Link>

            <Link
              to="/items"
              className="rounded-xl bg-sky-50 p-3.5 transition hover:bg-sky-100/80"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sky-600 shadow-sm">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                Browse Items
              </p>
              <p className="text-[11px] text-slate-600">See all reports</p>
            </Link>

            <Link
              to="/items?status=recovered"
              className="rounded-xl bg-amber-50 p-3.5 transition hover:bg-amber-100/80"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-amber-600 shadow-sm">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8.5 12.5 2.5 2.5 4.5-5" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">
                Recovered
              </p>
              <p className="text-[11px] text-slate-600">Returned items</p>
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Campus Guidelines
          </h2>
          <div className="mt-3 space-y-2.5">
            <Link
              to="/report"
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Lost &amp; Found Guidelines
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Include clear descriptions and exact campus locations.
                </p>
              </div>
              <span className="text-xs text-slate-400">&rsaquo;</span>
            </Link>

            <Link
              to="/moderator"
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Claim Verification &amp; Privacy
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Emails stay private; claims are reviewed in Moderator Inbox.
                </p>
              </div>
              <span className="text-xs text-slate-400">&rsaquo;</span>
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No recent activity yet. Reports submitted to MongoDB will appear
              here.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {recentActivity.map((item) => {
                const isRecovered = item.status === 'recovered';
                const isFound = item.type === 'found';
                return (
                  <li key={item.id}>
                    <Link
                      to={`/items/${item.id}`}
                      className="flex items-start justify-between gap-3 rounded-lg p-1.5 transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isRecovered
                              ? 'bg-emerald-100 text-emerald-700'
                              : isFound
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-violet-100 text-violet-700'
                          }`}
                        >
                          <StatIcon
                            type={
                              isRecovered
                                ? 'check'
                                : isFound
                                  ? 'box'
                                  : 'clock'
                            }
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {isRecovered
                              ? `Recovered: ${item.title}`
                              : `Item ${item.type}: ${item.title}`}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            in {item.location}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </aside>

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );
}

export default Dashboard;
