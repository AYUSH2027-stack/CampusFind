import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchItems } from '../api/campusApi.js';
import Filters from '../components/Filters.jsx';
import ItemCard from '../components/ItemCard.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateMessage.jsx';

const QUICK_TABS = [
  { id: 'all', label: 'All Reports', type: '', status: '' },
  { id: 'open-lost', label: 'Open Lost', type: 'lost', status: 'open' },
  { id: 'open-found', label: 'Open Found', type: 'found', status: 'open' },
  { id: 'recovered', label: 'Recovered', type: '', status: 'recovered' },
];

function BrowseItems() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'newest';
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [viewMode, setViewMode] = useState('grid');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickViewItem, setQuickViewItem] = useState(null);

  useEffect(() => {
    setQueryInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const trimmedInput = queryInput.trim();
    if (trimmedInput === urlQuery.trim()) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmedInput) {
        next.set('q', trimmedInput);
      } else {
        next.delete('q');
      }
      next.delete('page');
      setSearchParams(next, { replace: true });
    }, 300);

    return () => clearTimeout(timer);
  }, [queryInput, urlQuery, searchParams, setSearchParams]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value && !(key === 'sort' && value === 'newest')) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  }

  function applyQuickTab(tab) {
    const next = new URLSearchParams(searchParams);
    if (tab.type) next.set('type', tab.type);
    else next.delete('type');

    if (tab.status) next.set('status', tab.status);
    else next.delete('status');

    next.delete('page');
    setSearchParams(next);
  }

  function handleReset() {
    setQueryInput('');
    setSearchParams(new URLSearchParams());
  }

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchItems({
        q: urlQuery,
        type,
        category,
        status,
        sort,
        page,
        limit: 12,
      });
      setItems(data.items || []);
      setPagination(
        data.pagination || {
          total: 0,
          page: 1,
          limit: 12,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(err.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [urlQuery, type, category, status, sort, page]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Browse Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search lost and found items reported across campus.
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center justify-center self-start rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 sm:self-auto"
        >
          Report an Item
        </Link>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Quick filters">
        {QUICK_TABS.map((tab) => {
          const isActive = type === tab.type && status === tab.status;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => applyQuickTab(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <Filters
        query={queryInput}
        type={type}
        category={category}
        status={status}
        sort={sort}
        viewMode={viewMode}
        onQueryChange={setQueryInput}
        onTypeChange={(value) => updateParam('type', value)}
        onCategoryChange={(value) => updateParam('category', value)}
        onStatusChange={(value) => updateParam('status', value)}
        onSortChange={(value) => updateParam('sort', value)}
        onViewModeChange={setViewMode}
        onReset={handleReset}
      />

      {loading ? (
        <LoadingState message="Searching campus reports..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadItems} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No matching reports found"
          description={
            urlQuery || type || category || status
              ? 'Try clearing or adjusting your search keywords and filters.'
              : 'No lost or found reports have been submitted yet.'
          }
          action={
            urlQuery || type || category || status ? (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            ) : (
              <Link
                to="/report"
                className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Submit First Report
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <p>
              Showing {items.length} of {pagination.total} report
              {pagination.total === 1 ? '' : 's'}
            </p>
            {pagination.totalPages > 1 && (
              <p>
                Page {pagination.page} of {pagination.totalPages}
              </p>
            )}
          </div>

          <div
            className={
              viewMode === 'list'
                ? 'space-y-3'
                : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
            }
          >
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                onQuickView={setQuickViewItem}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(Math.max(1, page - 1)))}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  updateParam(
                    'page',
                    String(Math.min(pagination.totalPages, page + 1))
                  )
                }
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );
}

export default BrowseItems;
