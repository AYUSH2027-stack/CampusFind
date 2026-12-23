function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            CampusFind
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Phase 1 Scaffold
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            CampusFind — Lost &amp; Found Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Frontend scaffold with React, Vite, and Tailwind CSS is ready. Pages and API
            integration will be added in Phase 3 after the Express + MongoDB backend is
            completed in Phase 2.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
