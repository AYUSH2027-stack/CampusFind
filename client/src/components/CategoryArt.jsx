function CategoryArt({ category, className = 'h-14 w-14' }) {
  switch (category) {
    case 'wallet':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="8" y="16" width="44" height="32" rx="6" fill="#27272A" />
          <rect x="11" y="19" width="38" height="26" rx="4" stroke="#52525B" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="34" y="25" width="20" height="14" rx="4" fill="#3F3F46" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="41" cy="32" r="2.5" fill="#FBBF24" />
          <rect x="16" y="12" width="20" height="6" rx="2" fill="#38BDF8" />
        </svg>
      );
    case 'electronics':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M16 34v-4a16 16 0 0 1 32 0v4" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <rect x="11" y="30" width="9" height="18" rx="4.5" fill="#334155" />
          <rect x="44" y="30" width="9" height="18" rx="4.5" fill="#334155" />
          <rect x="14" y="33" width="4" height="12" rx="2" fill="#6366F1" />
          <rect x="46" y="33" width="4" height="12" rx="2" fill="#6366F1" />
        </svg>
      );
    case 'id-card':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M26 8h12l-2 10h-8L26 8Z" fill="#4F46E5" />
          <rect x="12" y="18" width="40" height="30" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="12" y="18" width="40" height="8" rx="3" fill="#4F46E5" />
          <rect x="17" y="30" width="12" height="13" rx="2" fill="#E0E7FF" />
          <circle cx="23" cy="34.5" r="2.5" fill="#4F46E5" />
          <rect x="33" y="31" width="14" height="3" rx="1.5" fill="#94A3B8" />
          <rect x="33" y="37" width="10" height="3" rx="1.5" fill="#CBD5E1" />
        </svg>
      );
    case 'bag':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M24 16v-3a8 8 0 0 1 16 0v3" stroke="#1E3A8A" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="15" y="16" width="34" height="36" rx="10" fill="#1D4ED8" />
          <rect x="20" y="31" width="24" height="16" rx="4" fill="#1E40AF" />
          <path d="M22 31h20" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
          <rect x="28" y="23" width="8" height="3" rx="1.5" fill="#60A5FA" />
        </svg>
      );
    case 'keys':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="22" cy="24" r="9" stroke="#F59E0B" strokeWidth="4" fill="#FEF3C7" />
          <path d="M29 30l21 21M42 43l5-5M46 47l4-4" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
          <rect x="10" y="36" width="12" height="16" rx="4" fill="#EF4444" />
          <circle cx="16" cy="40" r="1.8" fill="#FEE2E2" />
        </svg>
      );
    case 'phone':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="19" y="8" width="26" height="48" rx="6" fill="#0F172A" />
          <rect x="22" y="13" width="20" height="36" rx="3" fill="#38BDF8" />
          <rect x="27" y="10" width="10" height="2" rx="1" fill="#334155" />
          <circle cx="32" cy="52" r="1.8" fill="#475569" />
          <path d="M25 26l6-6 8 8-6 6-8-8Z" fill="#BAE6FD" opacity="0.6" />
        </svg>
      );
    case 'books':
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="14" y="14" width="32" height="38" rx="4" fill="#059669" />
          <rect x="18" y="14" width="28" height="38" rx="3" fill="#10B981" />
          <rect x="22" y="21" width="18" height="8" rx="2" fill="#ECFDF5" />
          <rect x="14" y="45" width="34" height="7" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="24" y="11" width="16" height="6" rx="2" fill="#0F172A" />
          <rect x="21" y="17" width="22" height="35" rx="6" fill="#1E293B" />
          <rect x="25" y="23" width="14" height="16" rx="2" fill="#334155" />
          <path d="M28 32l4-4 4 4" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export default CategoryArt;
