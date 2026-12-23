import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext.jsx';
import { formatCategory, formatDate } from '../utils/formatters.js';
import CategoryArt from './CategoryArt.jsx';
import { StatusBadge, TypeBadge } from './StatusBadge.jsx';

function QuickViewModal({ item, onClose }) {
  const { isSaved, toggleSaved } = usePortal();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    function handleKey(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  const saved = isSaved(item.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <TypeBadge type={item.type} />
            <StatusBadge status={item.status} />
            <span className="text-xs font-medium text-slate-500">
              {formatCategory(item.category)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close quick view"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#faf7f2] p-4">
            {item.imageUrl && !imgFailed ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                onError={() => setImgFailed(true)}
                className="max-h-48 w-full object-contain"
              />
            ) : (
              <CategoryArt category={item.category} className="h-24 w-24" />
            )}
          </div>

          <div>
            <h2
              id="quick-view-title"
              className="text-lg font-bold text-slate-900"
            >
              {item.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {item.description}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
            <div>
              <dt className="text-slate-500">Location</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {item.location}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Date</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatDate(item.dateOccurred)}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Reported By</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {item.reporterName}{' '}
                <span className="font-normal text-slate-400">
                  (email kept private)
                </span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => toggleSaved(item)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                saved
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill={saved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
              <span>{saved ? 'Saved' : 'Save Item'}</span>
            </button>

            <Link
              to={`/items/${item.id}`}
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:flex-none"
            >
              {item.status === 'open'
                ? 'Open Full Details & Submit Claim'
                : 'Open Full Details'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickViewModal;
