import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { createItem } from '../api/campusApi.js';
import CategoryArt from '../components/CategoryArt.jsx';
import { StatusBadge, TypeBadge } from '../components/StatusBadge.jsx';
import { usePortal } from '../context/PortalContext.jsx';
import { CATEGORIES } from '../utils/constants.js';
import {
  formatCategory,
  formatDate,
  getTodayInputValue,
  isValidEmail,
  isValidHttpUrl,
} from '../utils/formatters.js';

const COMMON_LOCATIONS = [
  'Central Library',
  'Main Canteen',
  'Academic Block A',
  'Main Gate',
  'Sports Complex',
  'Main Auditorium',
];

function getInitialType(searchParams) {
  const param = searchParams.get('type');
  return param === 'found' ? 'found' : 'lost';
}

function createInitialForm(initialType) {
  return {
    type: initialType,
    title: '',
    category: 'wallet',
    description: '',
    location: '',
    dateOccurred: getTodayInputValue(),
    imageUrl: '',
    reporterName: '',
    reporterEmail: '',
  };
}

function validateReportForm(values) {
  const errors = {};

  if (!['lost', 'found'].includes(values.type)) {
    errors.type = 'Please select Lost or Found.';
  }

  const title = values.title.trim();
  if (title.length < 3 || title.length > 100) {
    errors.title = 'Title must be between 3 and 100 characters.';
  }

  if (!values.category) {
    errors.category = 'Please choose a category.';
  }

  const location = values.location.trim();
  if (location.length < 2 || location.length > 120) {
    errors.location = 'Location must be between 2 and 120 characters.';
  }

  if (!values.dateOccurred) {
    errors.dateOccurred = 'Date lost or found is required.';
  } else if (values.dateOccurred > getTodayInputValue()) {
    errors.dateOccurred = 'Date cannot be in the future.';
  }

  const description = values.description.trim();
  if (description.length < 10 || description.length > 1000) {
    errors.description = 'Description must be between 10 and 1000 characters.';
  }

  const reporterName = values.reporterName.trim();
  if (reporterName.length < 2 || reporterName.length > 80) {
    errors.reporterName = 'Your name must be between 2 and 80 characters.';
  }

  if (!isValidEmail(values.reporterEmail)) {
    errors.reporterEmail = 'Please enter a valid email address.';
  }

  if (!isValidHttpUrl(values.imageUrl)) {
    errors.imageUrl = 'Image URL must start with http:// or https://.';
  }

  return errors;
}

function ReportItem() {
  const [searchParams] = useSearchParams();
  const { notify } = usePortal();
  const initialType = getInitialType(searchParams);

  const [form, setForm] = useState(() => createInitialForm(initialType));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [createdItem, setCreatedItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'lost' || paramType === 'found') {
      setForm((prev) => ({ ...prev, type: paramType }));
    }
  }, [searchParams]);

  const today = getTodayInputValue();

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setCreatedItem(null);

    const errors = validateReportForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        type: form.type,
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        location: form.location.trim(),
        dateOccurred: form.dateOccurred,
        imageUrl: form.imageUrl.trim() || null,
        reporterName: form.reporterName.trim(),
        reporterEmail: form.reporterEmail.trim(),
      };

      const item = await createItem(payload);
      setCreatedItem(item);
      setFieldErrors({});
      setForm(createInitialForm(form.type));
      notify('Item report published to MongoDB.', 'success');
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const nextErrors = {};
        err.errors.forEach((itemErr) => {
          if (itemErr.field && !nextErrors[itemErr.field]) {
            nextErrors[itemErr.field] = itemErr.message;
          }
        });
        setFieldErrors(nextErrors);
      }
      setSubmitError(err.message || 'Could not submit item report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Report a Lost or Found Item
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide clear details so students can identify and recover the item.
        </p>
      </div>

      {createdItem && (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
          role="status"
          aria-live="polite"
        >
          <p className="text-sm font-semibold">
            Report published: {createdItem.title}
          </p>
          <p className="mt-1 text-sm text-emerald-800">
            Your {createdItem.type} report is now saved in MongoDB and visible in
            the campus directory.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              to={`/items/${createdItem.id}`}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              View Report
            </Link>
            <Link
              to="/items"
              className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Browse All Reports
            </Link>
          </div>
        </div>
      )}

      {submitError && (
        <div
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          role="alert"
        >
          {submitError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <fieldset>
            <legend className="text-sm font-medium text-slate-800">
              Report Type <span className="text-rose-600">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {[
                { value: 'lost', label: 'I Lost Something' },
                { value: 'found', label: 'I Found Something' },
              ].map((option) => {
                const active = form.type === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="type"
                      value={option.value}
                      checked={active}
                      onChange={(e) => handleChange('type', e.target.value)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            {fieldErrors.type && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.type}</p>
            )}
          </fieldset>

          <div>
            <label
              htmlFor="item-title"
              className="block text-sm font-medium text-slate-800"
            >
              Item Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="item-title"
              type="text"
              required
              maxLength={100}
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g., Black Leather Wallet or Blue Water Bottle"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="item-category"
                className="block text-sm font-medium text-slate-800"
              >
                Category <span className="text-rose-600">*</span>
              </label>
              <select
                id="item-category"
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="item-date"
                className="block text-sm font-medium text-slate-800"
              >
                Date {form.type === 'found' ? 'Found' : 'Lost'}{' '}
                <span className="text-rose-600">*</span>
              </label>
              <input
                id="item-date"
                type="date"
                required
                max={today}
                value={form.dateOccurred}
                onChange={(e) => handleChange('dateOccurred', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {fieldErrors.dateOccurred && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.dateOccurred}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="item-location"
              className="block text-sm font-medium text-slate-800"
            >
              Campus Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="item-location"
              type="text"
              required
              maxLength={120}
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., Central Library 2nd Floor, Canteen, Main Gate"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {COMMON_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => handleChange('location', loc)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 hover:border-slate-400 hover:text-slate-900"
                >
                  {loc}
                </button>
              ))}
            </div>
            {fieldErrors.location && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.location}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="item-description"
                className="block text-sm font-medium text-slate-800"
              >
                Description <span className="text-rose-600">*</span>
              </label>
              <span className="text-xs text-slate-400">
                {form.description.trim().length}/1000
              </span>
            </div>
            <textarea
              id="item-description"
              rows={4}
              required
              maxLength={1000}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Color, brand, distinguishing marks, or time when it was lost/found (at least 10 characters)..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="item-image-url"
              className="block text-sm font-medium text-slate-800"
            >
              Image URL{' '}
              <span className="text-xs font-normal text-slate-500">
                (Optional)
              </span>
            </label>
            <input
              id="item-image-url"
              type="url"
              value={form.imageUrl}
              onChange={(e) => handleChange('imageUrl', e.target.value)}
              placeholder="https://example.com/item-photo.jpg"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
            {fieldErrors.imageUrl && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.imageUrl}
              </p>
            )}
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reporter-name"
                className="block text-sm font-medium text-slate-800"
              >
                Your Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="reporter-name"
                type="text"
                required
                maxLength={80}
                value={form.reporterName}
                onChange={(e) => handleChange('reporterName', e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              {fieldErrors.reporterName && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.reporterName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reporter-email"
                className="block text-sm font-medium text-slate-800"
              >
                Your Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="reporter-email"
                type="email"
                required
                value={form.reporterEmail}
                onChange={(e) => handleChange('reporterEmail', e.target.value)}
                placeholder="student@campus.edu"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Kept private on the server; never displayed publicly.
              </p>
              {fieldErrors.reporterEmail && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.reporterEmail}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to="/items"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Live Public Card Preview
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-center rounded-xl border border-amber-100 bg-[#faf7f2] py-4">
                <CategoryArt category={form.category} className="h-16 w-16" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <TypeBadge type={form.type} />
                  <StatusBadge status="open" />
                </div>
                <span className="text-xs font-medium text-slate-600">
                  {formatCategory(form.category)}
                </span>
              </div>

              <h2 className="mt-3 text-base font-semibold text-slate-900">
                {form.title.trim() || 'Item title will appear here'}
              </h2>
              <p className="mt-1.5 line-clamp-3 text-sm text-slate-600">
                {form.description.trim() ||
                  'Your description helps students confirm identifying details.'}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {form.location.trim() || 'Campus location'}
                </span>
                <span>{formatDate(form.dateOccurred)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Privacy Check</p>
              <p className="mt-1">
                Public listings show{' '}
                <strong>{form.reporterName.trim() || 'your name'}</strong> only.
                Your email is stored privately in MongoDB and omitted from all
                public API responses.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default ReportItem;
