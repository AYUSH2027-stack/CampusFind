import { useEffect, useState } from 'react';
import { usePortal } from '../context/PortalContext.jsx';

function RoleSwitchModal() {
  const {
    role,
    isModerator,
    roleModalOpen,
    setRoleModalOpen,
    unlockModerator,
    switchToStudent,
  } = usePortal();

  const [keyInput, setKeyInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!roleModalOpen) {
      setKeyInput('');
      setError('');
    }
  }, [roleModalOpen]);

  if (!roleModalOpen) {
    return null;
  }

  async function handleUnlock(event) {
    event.preventDefault();
    setError('');
    if (!keyInput.trim()) {
      setError('Enter the ADMIN_ACCESS_KEY from server/.env.');
      return;
    }

    setSubmitting(true);
    try {
      await unlockModerator(keyInput);
    } catch (err) {
      setError(err.message || 'Invalid moderator access key.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
      onClick={() => setRoleModalOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="role-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Demo Role-Based Access
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Current role:{' '}
              <span className="font-semibold capitalize text-indigo-700">
                {role}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoleModalOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close role dialog"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div
            className={`rounded-xl border p-3 ${
              !isModerator
                ? 'border-indigo-500 bg-indigo-50/70'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className="font-bold text-slate-900">Student</p>
            <ul className="mt-1.5 space-y-1 text-slate-600">
              <li>Report Lost &amp; Found</li>
              <li>Search &amp; Save Items</li>
              <li>Submit Claims</li>
            </ul>
          </div>

          <div
            className={`rounded-xl border p-3 ${
              isModerator
                ? 'border-indigo-500 bg-indigo-50/70'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className="font-bold text-slate-900">Campus Moderator</p>
            <ul className="mt-1.5 space-y-1 text-slate-600">
              <li>View Claim Inbox</li>
              <li>Review / Resolve Claims</li>
              <li>Reopen or Delete Spam</li>
            </ul>
          </div>
        </div>

        {isModerator ? (
          <div className="mt-5 space-y-3">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              Moderator permissions are active and verified against the backend.
            </p>
            <button
              type="button"
              onClick={() => {
                switchToStudent();
                setRoleModalOpen(false);
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Switch Back to Student Role
            </button>
          </div>
        ) : (
          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="modal-admin-key"
                className="block text-xs font-semibold text-slate-800"
              >
                Enter Moderator Access Key to Unlock
              </label>
              <input
                id="modal-admin-key"
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="ADMIN_ACCESS_KEY from server/.env"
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
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Verifying Key...' : 'Switch to Campus Moderator'}
            </button>

            <p className="text-[11px] text-slate-500">
              Demo gate only: key is verified via the server{' '}
              <code>x-admin-key</code> header and never hard-coded in React.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default RoleSwitchModal;
