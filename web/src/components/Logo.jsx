export default function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="15" cy="27" rx="13" ry="16" fill="#93c5fd" />
      <ellipse cx="49" cy="27" rx="13" ry="16" fill="#93c5fd" />
      <circle cx="32" cy="27" r="15" fill="#1d4ed8" />
      <path d="M32 36 V49 Q32 57 40 56" fill="none" stroke="#1d4ed8" strokeWidth="7" strokeLinecap="round" />
      <circle cx="26" cy="25" r="2" fill="#fff" />
      <circle cx="38" cy="25" r="2" fill="#fff" />
    </svg>
  )
}
