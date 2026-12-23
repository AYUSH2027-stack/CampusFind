import { CATEGORIES } from '../utils/constants.js';
import { formatCategory } from '../utils/formatters.js';

function Filters({
  query,
  type,
  category,
  status,
  sort,
  viewMode,
  onQueryChange,
  onTypeChange,
  onCategoryChange,
  onStatusChange,
  onSortChange,
  onViewModeChange,
  onReset,
}) {
  const activeChips = [
    query ? { key: 'q', label: `Search: "${query}"`, clear: () => onQueryChange('') } : null,
    type ? { key: 'type', label: `Type: ${type}`, clear: () => onTypeChange('') } : null,
    category
      ? {
          key: 'category',
          label: `Category: ${formatCategory(category)}`,
          clear: () => onCategoryChange(''),
        }
      : null,
    status
      ? { key: 'status', label: `Status: ${status}`, clear: () => onStatusChange('') }
      : null,
  ].filter(Boolean);

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      aria-label="Search and filters"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2">
          <label
            htmlFor="search-query"
            className="block text-xs font-medium text-slate-700"
          >
            Search reports
          </label>
          <input
            id="search-query"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Title, description, or campus location..."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="filter-type"
            className="block text-xs font-medium text-slate-700"
          >
            Type
          </label>
          <select
            id="filter-type"
            value={type}
            onChange={(e) => onTypeChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="block text-xs font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="recovered">Recovered</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-sort"
            className="block text-xs font-medium text-slate-700"
          >
            Sort by
          </label>
          <select
            id="filter-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="newest">Newest Reported</option>
            <option value="oldest">Oldest Reported</option>
            <option value="incident">Incident Date</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true" className="text-slate-500">
                &times;
              </span>
            </button>
          ))}
          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
          role="group"
          aria-label="View mode"
        >
          {[
            { value: 'grid', label: 'Grid' },
            { value: 'list', label: 'List' },
          ].map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => onViewModeChange(mode.value)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                viewMode === mode.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Filters;
