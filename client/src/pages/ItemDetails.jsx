import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  deleteModeratorItem,
  fetchItemById,
  submitClaim,
  updateItemStatus,
} from '../api/campusApi.js';
import CategoryArt from '../components/CategoryArt.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { ErrorState, LoadingState } from '../components/StateMessage.jsx';
import { StatusBadge, TypeBadge } from '../components/StatusBadge.jsx';
import { usePortal } from '../context/PortalContext.jsx';
import {
  formatCategory,
  formatDate,
  isValidEmail,
} from '../utils/formatters.js';

function validateClaimForm(values) {
  const errors = {};

  const name = values.claimantName.trim();
  if (name.length < 2 || name.length > 80) {
    errors.claimantName = 'Your name must be between 2 and 80 characters.';
  }

  if (!isValidEmail(values.claimantEmail)) {
    errors.claimantEmail = 'Please enter a valid email address.';
  }

  const message = values.message.trim();
  if (message.length < 10 || message.length > 1000) {
    errors.message =
      'Please provide at least 10 characters explaining how you can verify ownership.';
  }

  return errors;
}

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    isModerator,
    adminKey,
    setRoleModalOpen,
    isSaved,
    toggleSaved,
    notify,
  } = usePortal();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);

  const [confirmingRecover, setConfirmingRecover] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingItem, setDeletingItem] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const [claimForm, setClaimForm] = useState({
    claimantName: '',
    claimantEmail: '',
    message: '',
  });
  const [claimErrors, setClaimErrors] = useState({});
  const [claimSubmitError, setClaimSubmitError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError('');
    setImageError(false);
    try {
      const data = await fetchItemById(id);
      setItem(data);
    } catch (err) {
      setError(err.message || 'Could not load item details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Report link copied to clipboard.', 'success');
    } catch {
      notify('Could not copy link automatically.', 'error');
    }
  }

  async function handleStatusUpdate(nextStatus) {
    if (!item || item.status === nextStatus) {
      return;
    }

    setUpdatingStatus(true);
    setStatusError('');
    setStatusNotice('');
    try {
      const updated = await updateItemStatus(item.id, nextStatus);
      setItem(updated);
      setConfirmingRecover(false);
      const msg =
        nextStatus === 'recovered'
          ? 'This item has been marked as recovered.'
          : 'This item has been reopened.';
      setStatusNotice(msg);
      notify(msg, 'success');
    } catch (err) {
      setStatusError(err.message || 'Failed to update item status.');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDeleteReport() {
    if (!item || !isModerator || !adminKey) {
      return;
    }

    setDeletingItem(true);
    setStatusError('');
    try {
      await deleteModeratorItem(item.id, adminKey);
      notify('Report deleted by Moderator.', 'success');
      navigate('/items');
    } catch (err) {
      setStatusError(err.message || 'Failed to delete item report.');
      setDeletingItem(false);
    }
  }

  function handleClaimFieldChange(field, value) {
    setClaimForm((prev) => ({ ...prev, [field]: value }));
    if (claimErrors[field]) {
      setClaimErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleClaimSubmit(event) {
    event.preventDefault();
    setClaimSubmitError('');
    setClaimSuccess('');

    const errors = validateClaimForm(claimForm);
    if (Object.keys(errors).length > 0) {
      setClaimErrors(errors);
      return;
    }

    setSubmittingClaim(true);
    try {
      await submitClaim(id, {
        claimantName: claimForm.claimantName.trim(),
        claimantEmail: claimForm.claimantEmail.trim(),
        message: claimForm.message.trim(),
      });
      setClaimSuccess(
        'Claim request submitted. Your details have been stored for review.'
      );
      notify('Claim request submitted.', 'success');
      setClaimErrors({});
      setClaimForm({ claimantName: '', claimantEmail: '', message: '' });
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const nextErrors = {};
        err.errors.forEach((fieldErr) => {
          if (fieldErr.field && !nextErrors[fieldErr.field]) {
            nextErrors[fieldErr.field] = fieldErr.message;
          }
        });
        setClaimErrors(nextErrors);
      }
      setClaimSubmitError(err.message || 'Could not submit claim request.');
    } finally {
      setSubmittingClaim(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading item details..." />;
  }

  if (error || !item) {
    return (
      <div className="space-y-4">
        <Link
          to="/items"
          className="inline-flex text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline"
        >
          &larr; Back to Browse Items
        </Link>
        <ErrorState
          message={error || 'Item report not found.'}
          onRetry={loadItem}
        />
      </div>
    );
  }

  const isRecovered = item.status === 'recovered';
  const saved = isSaved(item.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/items"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-700 hover:underline"
        >
          <span>&larr;</span>
          <span>Back to Browse Items</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSaved(item)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-sm transition ${
              saved
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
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

          <button
            type="button"
            onClick={handleCopyLink}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Copy Link
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TypeBadge type={item.type} />
              <StatusBadge status={item.status} />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              <CategoryIcon category={item.category} className="h-3.5 w-3.5" />
              {formatCategory(item.category)}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>

          <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-[#faf7f2] p-5">
            {item.imageUrl && !imageError ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                onError={() => setImageError(true)}
                className="max-h-72 w-full object-contain"
              />
            ) : (
              <CategoryArt category={item.category} className="h-28 w-28" />
            )}
          </div>

          {item.imageUrl && imageError && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Provided image URL could not be previewed. Showing category
              illustration instead.
            </p>
          )}

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Description
            </h2>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {item.description}
            </p>
          </div>

          <dl className="grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Campus Location
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {item.location}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Date {item.type === 'found' ? 'Found' : 'Lost'}
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {formatDate(item.dateOccurred)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">
                Reported By
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {item.reporterName}
              </dd>
            </div>
          </dl>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            {statusNotice && (
              <p
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                role="status"
              >
                {statusNotice}
              </p>
            )}
            {statusError && (
              <p
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
                role="alert"
              >
                {statusError}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Demo note: Status recovery can be tested directly. Reopening or
                deleting reports requires Campus Moderator role.
              </p>

              {!isRecovered && !confirmingRecover && (
                <button
                  type="button"
                  onClick={() => setConfirmingRecover(true)}
                  className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Mark as Recovered
                </button>
              )}

              {!isRecovered && confirmingRecover && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleStatusUpdate('recovered')}
                    className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {updatingStatus ? 'Updating...' : 'Confirm Recovered'}
                  </button>
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => setConfirmingRecover(false)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Moderator Controls
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isModerator
                      ? 'Verified Moderator access active — you can reopen or delete this report.'
                      : 'Role-protected actions (Reopen / Delete report) require Moderator role.'}
                  </p>
                </div>

                {!isModerator ? (
                  <button
                    type="button"
                    onClick={() => setRoleModalOpen(true)}
                    className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Unlock Moderator Role
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {isRecovered && (
                      <button
                        type="button"
                        disabled={updatingStatus}
                        onClick={() => handleStatusUpdate('open')}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60"
                      >
                        Reopen Report
                      </button>
                    )}

                    {!confirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(true)}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Delete Report
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={deletingItem}
                          onClick={handleDeleteReport}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {deletingItem ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingItem}
                          onClick={() => setConfirmingDelete(false)}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            I Think This Is Mine
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Submit a claim request with proof of ownership.
          </p>

          {isRecovered ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              This item is already marked as <strong>Recovered</strong>, so new
              claim requests are closed.
            </div>
          ) : (
            <form
              onSubmit={handleClaimSubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              {claimSuccess && (
                <div
                  className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800"
                  role="status"
                  aria-live="polite"
                >
                  {claimSuccess}
                </div>
              )}

              {claimSubmitError && (
                <div
                  className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                  role="alert"
                >
                  {claimSubmitError}
                </div>
              )}

              <div>
                <label
                  htmlFor="claimant-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Your Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="claimant-name"
                  type="text"
                  required
                  maxLength={80}
                  value={claimForm.claimantName}
                  onChange={(e) =>
                    handleClaimFieldChange('claimantName', e.target.value)
                  }
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                {claimErrors.claimantName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {claimErrors.claimantName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="claimant-email"
                  className="block text-xs font-medium text-slate-700"
                >
                  Your Email <span className="text-rose-600">*</span>
                </label>
                <input
                  id="claimant-email"
                  type="email"
                  required
                  value={claimForm.claimantEmail}
                  onChange={(e) =>
                    handleClaimFieldChange('claimantEmail', e.target.value)
                  }
                  placeholder="you@campus.edu"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Stored privately; visible only in Moderator Inbox.
                </p>
                {claimErrors.claimantEmail && (
                  <p className="mt-1 text-xs text-rose-600">
                    {claimErrors.claimantEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="claim-message"
                  className="block text-xs font-medium text-slate-700"
                >
                  Proof of Ownership <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="claim-message"
                  rows={4}
                  required
                  maxLength={1000}
                  value={claimForm.message}
                  onChange={(e) =>
                    handleClaimFieldChange('message', e.target.value)
                  }
                  placeholder="Describe unique details (contents, scratches, stickers, serial digits)..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                {claimErrors.message && (
                  <p className="mt-1 text-xs text-rose-600">
                    {claimErrors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submittingClaim}
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingClaim ? 'Submitting Claim...' : 'Submit Claim Request'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}

export default ItemDetails;
