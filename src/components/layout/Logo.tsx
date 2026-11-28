export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#12335B" />
      <path d="M9 22V10h8M9 16h6M9 22h8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M20 22l3-5 3 2" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
