export function TypeBadge({ type }) {
  const isLost = type === 'lost';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
        isLost
          ? 'bg-violet-100 text-violet-700'
          : 'bg-emerald-100 text-emerald-700'
      }`}
    >
      {isLost ? 'Lost' : 'Found'}
    </span>
  );
}

export function StatusBadge({ status }) {
  const isRecovered = status === 'recovered';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
        isRecovered
          ? 'bg-teal-100 text-teal-800'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      {isRecovered ? 'Recovered' : 'Open'}
    </span>
  );
}
