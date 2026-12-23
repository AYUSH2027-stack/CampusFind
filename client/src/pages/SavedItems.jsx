import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchItems } from '../api/campusApi.js';
import ItemCard from '../components/ItemCard.jsx';
import QuickViewModal from '../components/QuickViewModal.jsx';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateMessage.jsx';
import { usePortal } from '../context/PortalContext.jsx';

function SavedItems() {
  const { savedIds } = usePortal();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickViewItem, setQuickViewItem] = useState(null);

  const loadSavedItems = useCallback(async () => {
    if (savedIds.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchItems({ limit: 50 });
      const savedSet = new Set(savedIds);
      setItems((data.items || []).filter((item) => savedSet.has(item.id)));
    } catch (err) {
      setError(err.message || 'Failed to load saved items.');
    } finally {
      setLoading(false);
    }
  }, [savedIds]);

  useEffect(() => {
    loadSavedItems();
  }, [loadSavedItems]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Saved Items
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Items you bookmarked locally to follow up on.
          </p>
        </div>

        <Link
          to="/items"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse More Items
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading your saved items..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSavedItems} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved items yet"
          description="Click the heart icon on any lost or found report card to keep track of it here."
          action={
            <Link
              to="/items"
              className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Reports
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onQuickView={setQuickViewItem}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );
}

export default SavedItems;
