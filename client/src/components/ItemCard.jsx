import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePortal } from '../context/PortalContext.jsx';
import { formatCategory, formatDate } from '../utils/formatters.js';
import CategoryArt from './CategoryArt.jsx';
import { StatusBadge, TypeBadge } from './StatusBadge.jsx';

function ItemThumbnail({ item, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const boxSize = size === 'sm' ? 'h-20 w-20' : 'h-24 w-24';

  if (item.imageUrl && !imgFailed) {
    return (
      <div
        className={`${boxSize} shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100`}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} flex shrink-0 items-center justify-center rounded-xl border border-amber-100/80 bg-[#faf7f2]`}
    >
      <CategoryArt category={item.category} className="h-14 w-14" />
    </div>
  );
}

function SaveButton({ item }) {
  const { isSaved, toggleSaved } = usePortal();
  const saved = isSaved(item.id);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleSaved(item);
      }}
      aria-label={saved ? 'Remove from saved items' : 'Save item'}
      title={saved ? 'Saved' : 'Save item'}
      className={`rounded-lg p-1.5 transition ${
        saved
          ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
          : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500'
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
    </button>
  );
}

function ItemCard({ item, viewMode = 'grid', onQuickView }) {
  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md sm:flex-row sm:items-center">
        <ItemThumbnail item={item} size="sm" />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={item.type} />
            <StatusBadge status={item.status} />
            <span className="text-xs font-medium text-slate-400">
              {formatCategory(item.category)}
            </span>
          </div>

          <h3 className="truncate text-sm font-bold text-slate-900">
            <Link to={`/items/${item.id}`} className="hover:text-indigo-700 hover:underline">
              {item.title}
            </Link>
          </h3>
          <p className="line-clamp-1 text-xs text-slate-600">
            {item.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
                <circle cx="12" cy="11" r="2" />
              </svg>
              {item.location}
            </span>
            <span className="inline-flex items-center gap-1">
              <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              {formatDate(item.dateOccurred)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <SaveButton item={item} />
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(item)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Quick View
            </button>
          )}
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            {item.status === 'open' ? 'View & Claim' : 'Details'}
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
      <Link to={`/items/${item.id}`} className="shrink-0">
        <ItemThumbnail item={item} size="md" />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <TypeBadge type={item.type} />
            {item.status === 'recovered' && <StatusBadge status={item.status} />}
          </div>
          <SaveButton item={item} />
        </div>

        <h3 className="mt-1 truncate text-sm font-bold text-slate-900">
          <Link
            to={`/items/${item.id}`}
            className="hover:text-indigo-700 hover:underline"
          >
            {item.title}
          </Link>
        </h3>

        <div className="mt-1 space-y-1 text-xs text-slate-500">
          <p className="flex items-center gap-1.5 truncate">
            <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
              <circle cx="12" cy="11" r="2" />
            </svg>
            <span className="truncate">{item.location}</span>
          </p>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <p className="flex items-center gap-1.5">
              <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>{formatDate(item.dateOccurred)}</span>
            </p>
            {onQuickView && (
              <button
                type="button"
                onClick={() => onQuickView(item)}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
              >
                Quick View
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default ItemCard;
