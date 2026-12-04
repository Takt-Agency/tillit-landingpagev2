/** The two people of the example loan, drawn in the TilliT colours: Thomas lends, Léonie borrows. */

const INK = '#2b2140';

function Face() {
  return (
    <>
      <circle cx="34.5" cy="38.5" r="1.7" fill={INK} />
      <circle cx="45.5" cy="38.5" r="1.7" fill={INK} />
      <path d="M35 45c3 3 7 3 10 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  );
}

export function ThomasAvatar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-thomas-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e4d9ff" />
          <stop offset="1" stopColor="#b79cf5" />
        </linearGradient>
        <clipPath id="avatar-thomas-clip">
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <g clipPath="url(#avatar-thomas-clip)">
        <rect width="80" height="80" fill="url(#avatar-thomas-bg)" />
        <path d="M11 84c0-16 12-25 29-25s29 9 29 25z" fill="#5b35d5" />
        <path d="M33 59c2 4 12 4 14 0l-2-3H35z" fill="#ffffff" opacity="0.9" />
        <rect x="34" y="47" width="12" height="14" rx="5" fill="#e3b08a" />
        <ellipse cx="40" cy="36" rx="14" ry="16" fill="#f2c7a5" />
        <path d="M26 35c-2-13 5-20 15-20 10 0 16 7 13 20-1-6-4-10-8-11-6 2-12 3-17 3-2 2-3 5-3 8z" fill={INK} />
        <Face />
      </g>
    </svg>
  );
}

export function LeonieAvatar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-leonie-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe6dc" />
          <stop offset="1" stopColor="#ffb39b" />
        </linearGradient>
        <clipPath id="avatar-leonie-clip">
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <g clipPath="url(#avatar-leonie-clip)">
        <rect width="80" height="80" fill="url(#avatar-leonie-bg)" />
        <path d="M21 40c0-17 8-26 19-26s19 9 19 26c0 10 1 17 4 24H17c3-7 4-14 4-24z" fill="#3a2230" />
        <path d="M11 84c0-16 12-25 29-25s29 9 29 25z" fill="#ef6f5c" />
        <rect x="34.5" y="47" width="11" height="14" rx="5" fill="#b9805c" />
        <ellipse cx="40" cy="36.5" rx="13" ry="15.5" fill="#d49a72" />
        <path d="M27 36c-1-11 5-17 13-17s14 6 13 17c-3-6-7-9-13-10-3 4-8 7-13 10z" fill="#3a2230" />
        <circle cx="27.2" cy="43" r="1.6" fill="#ffd27a" />
        <circle cx="52.8" cy="43" r="1.6" fill="#ffd27a" />
        <Face />
      </g>
    </svg>
  );
}
