import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchModeratorClaims,
  updateItemStatus,
  updateModeratorClaimStatus,
} from '../api/campusApi.js';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/StateMessage.jsx';
import { StatusBadge, TypeBadge } from '../components/StatusBadge.jsx';
import { usePortal } from '../context/PortalContext.jsx';
import { formatDate } from '../utils/formatters.js';

const CLAIM_STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  reviewed: 'bg-sky-100 text-sky-800',
  resolved: 'bg-emerald-100 text-emerald-800',
};

function ModeratorInbox() {
  const {
    adminKey,
    isModerator,
    unlockModerator,
    switchToStudent,
    notify,
  } = usePortal();

  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const loadClaims = useCallback(async (keyToUse) => {
    if (!keyToUse) {
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchModeratorClaims(keyToUse);
      setClaims(data.claims || []);
    } catch (err) {
      setError(err.message || 'Unable to load moderator claims.');
      if (err.status === 401 || err.status === 503) {
        switchToStudent();
        setClaims([]);
      }
    } finally {
      setLoading(false);
    }
  }, [switchToStudent]);

  useEffect(() => {
    if (isModerator && adminKey) {
      loadClaims(adminKey);
    } else {
      setClaims([]);
    }
  }, [isModerator, adminKey, loadClaims]);

  async function handleUnlock(event) {
    event.preventDefault();
    const trimmed = adminKeyInput.trim();
    if (!trimmed) {
      setError('Please enter your ADMIN_ACCESS_KEY from server/.env.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await unlockModerator(trimmed);
      setAdminKeyInput('');
    } catch (err) {
      setError(err.message || 'Invalid moderator access key.');
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(claimId, nextStatus) {
    setUpdatingId(claimId);
    setError('');
    try {
      const updated = await updateModeratorClaimStatus(
        claimId,
        nextStatus,
        adminKey
      );
      setClaims((prev) =>
        prev.map((claim) => (claim.id === claimId ? updated : claim))
      );
      notify(`Claim marked as ${nextStatus}.`, 'success');
    } catch (err) {
      setError(err.message || 'Failed to update claim status.');
    } finally {
      setUpdatingId('');
    }
  }

  async function handleMarkItemRecovered(itemId, claimId) {
    setUpdatingId(claimId);
    setError('');
    try {
      await updateItemStatus(itemId, 'recovered');
      setClaims((prev) =>
        prev.map((claim) =>
          claim.item?.id === itemId
            ? { ...claim, item: { ...claim.item, status: 'recovered' } }
            : claim
        )
      );
      notify('Referenced item marked as recovered.', 'success');
    } catch (err) {
      setError(err.message || 'Failed to update item status.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Moderator Claim Inbox
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Role-protected workspace for reviewing ownership claims and closing
            recovered items.
          </p>
        </div>

        {isModerator && (
          <button
            type="button"
            onClick={switchToStudent}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Lock &amp; Switch to Student
          </button>
        )}
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
        Demo Role Gate: Protected server-side via{' '}
        <code className="font-semibold">ADMIN_ACCESS_KEY</code> in the{' '}
        <code className="font-semibold">x-admin-key</code> request header.
        Public endpoints never expose claimant emails.
      </div>

      {!isModerator ? (
        <form
          onSubmit={handleUnlock}
          className="max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label
              htmlFor="admin-access-key"
              className="block text-sm font-semibold text-slate-800"
            >
              Moderator Access Key
            </label>
            <input
              id="admin-access-key"
              type="password"
              value={adminKeyInput}
              onChange={(e) => setAdminKeyInput(e.target.value)}
              placeholder="Enter ADMIN_ACCESS_KEY from server/.env"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Unlock Moderator Role'}
          </button>
        </form>
      ) : loading ? (
        <LoadingState message="Loading submitted claim requests..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadClaims(adminKey)} />
      ) : claims.length === 0 ? (
        <EmptyState
          title="No claim requests yet"
          description="Submitted claim requests will appear here once students submit claims on open items."
          action={
            <Link
              to="/items"
              className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Browse Items
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <article
              key={claim.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-md px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        CLAIM_STATUS_STYLES[claim.status] ||
                        'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {claim.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      Submitted {formatDate(claim.createdAt)}
                    </span>
                  </div>

                  {claim.item ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <TypeBadge type={claim.item.type} />
                      <StatusBadge status={claim.item.status} />
                      <Link
                        to={`/items/${claim.item.id}`}
                        className="text-sm font-bold text-slate-900 hover:text-indigo-700 hover:underline"
                      >
                        {claim.item.title}
                      </Link>
                      <span className="text-xs text-slate-500">
                        ({claim.item.location})
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm font-semibold text-slate-500">
                      Referenced item unavailable
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['pending', 'reviewed', 'resolved'].map((statusOption) => (
                    <button
                      key={statusOption}
                      type="button"
                      disabled={
                        claim.status === statusOption ||
                        updatingId === claim.id
                      }
                      onClick={() => handleStatusChange(claim.id, statusOption)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        claim.status === statusOption
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {statusOption}
                    </button>
                  ))}

                  {claim.item && claim.item.status === 'open' && (
                    <button
                      type="button"
                      disabled={updatingId === claim.id}
                      onClick={() =>
                        handleMarkItemRecovered(claim.item.id, claim.id)
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Mark Item Recovered
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold text-slate-800">
                  Claimant: {claim.claimantName}{' '}
                  <span className="font-normal text-slate-500">
                    ({claim.claimantEmail})
                  </span>
                </p>
                <p className="mt-1.5 text-sm text-slate-700">{claim.message}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ModeratorInbox;
