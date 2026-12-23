import { Link, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import { PortalProvider } from './context/PortalContext.jsx';
import BrowseItems from './pages/BrowseItems.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ItemDetails from './pages/ItemDetails.jsx';
import ModeratorInbox from './pages/ModeratorInbox.jsx';
import ReportItem from './pages/ReportItem.jsx';
import SavedItems from './pages/SavedItems.jsx';

function NotFoundPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you requested does not exist.
      </p>
      <Link
        to="/"
        className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Go to Dashboard
      </Link>
    </div>
  );
}

function App() {
  return (
    <PortalProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/items" element={<BrowseItems />} />
          <Route path="/report" element={<ReportItem />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/saved" element={<SavedItems />} />
          <Route path="/moderator" element={<ModeratorInbox />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </PortalProvider>
  );
}

export default App;
