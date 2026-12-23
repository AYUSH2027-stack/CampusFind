import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { verifyModeratorKey } from '../api/campusApi.js';

const SAVED_STORAGE_KEY = 'campusfind_saved_ids';
const ADMIN_KEY_SESSION_KEY = 'campusfind_moderator_key';

const PortalContext = createContext(null);

function readSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function PortalProvider({ children }) {
  const [adminKey, setAdminKey] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_KEY_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedIds);
  const [toasts, setToasts] = useState([]);

  const role = adminKey ? 'moderator' : 'student';

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [savedIds]);

  const notify = useCallback((message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const unlockModerator = useCallback(
    async (keyInput) => {
      const trimmed = String(keyInput || '').trim();
      await verifyModeratorKey(trimmed);
      setAdminKey(trimmed);
      try {
        sessionStorage.setItem(ADMIN_KEY_SESSION_KEY, trimmed);
      } catch {
        // Ignore session storage errors.
      }
      setRoleModalOpen(false);
      notify('Switched to Campus Moderator role.', 'success');
    },
    [notify]
  );

  const switchToStudent = useCallback(() => {
    setAdminKey('');
    try {
      sessionStorage.removeItem(ADMIN_KEY_SESSION_KEY);
    } catch {
      // Ignore session storage errors.
    }
    notify('Switched back to Student view.', 'info');
  }, [notify]);

  const isSaved = useCallback(
    (itemId) => savedIds.includes(itemId),
    [savedIds]
  );

  const toggleSaved = useCallback(
    (item) => {
      const itemId = typeof item === 'string' ? item : item?.id;
      if (!itemId) return;

      setSavedIds((prev) => {
        const exists = prev.includes(itemId);
        const next = exists
          ? prev.filter((id) => id !== itemId)
          : [itemId, ...prev];
        notify(
          exists ? 'Removed from Saved Items.' : 'Saved to your watchlist.',
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [notify]
  );

  const value = useMemo(
    () => ({
      role,
      adminKey,
      isModerator: role === 'moderator',
      roleModalOpen,
      setRoleModalOpen,
      unlockModerator,
      switchToStudent,
      savedIds,
      savedCount: savedIds.length,
      isSaved,
      toggleSaved,
      notify,
    }),
    [
      role,
      adminKey,
      roleModalOpen,
      unlockModerator,
      switchToStudent,
      savedIds,
      isSaved,
      toggleSaved,
      notify,
    ]
  );

  return (
    <PortalContext.Provider value={value}>
      {children}

      {toasts.length > 0 && (
        <div
          className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-lg ${
                toast.tone === 'success'
                  ? 'bg-emerald-600 text-white'
                  : toast.tone === 'error'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-white'
              }`}
            >
              <span>{toast.message}</span>
            </div>
          ))}
        </div>
      )}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used inside PortalProvider');
  }
  return ctx;
}
