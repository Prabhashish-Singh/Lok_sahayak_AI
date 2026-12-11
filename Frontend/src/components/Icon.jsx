const shapes = {
  brand: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H9l-4 3v-5A7.5 7.5 0 0 1 9.5 4H12" />
      <path d="M12 8h6m-3-3v6m4-8v4m-2-2h4M8 12h.01m3.5 0h.01m3.5 0h.01" />
    </>
  ),
  education: (
    <path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 2.7 8 2.7 12 0v-6m4-2v7" />
  ),
  rural: (
    <path d="M12 22v-9M12 17C5 17 3 13 3 7c6 0 9 3 9 8m0-2c0-6 3-9 9-9 0 6-3 9-9 9M4 22h16" />
  ),
  law: (
    <path d="M12 3v17M6 21h12M3 7h18M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8ZM2 15a4 4 0 0 0 8 0m4 0a4 4 0 0 0 8 0" />
  ),
  microphone: (
    <>
      <rect x="9" y="2" width="6" height="13" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  arrow: <path d="m9 18 6-6-6-6" />,
  diagonal: <path d="M6 18 18 6M8 6h10v10" />,
  shield: (
    <>
      <path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  chat: (
    <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 3v-6a7.5 7.5 0 0 1 6-12h2.5A7.5 7.5 0 0 1 20 11.5Z" />
  ),
  swap: <path d="M3 8h17m-4-4 4 4-4 4m5 4H4m4-4-4 4 4 4" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
    </>
  ),
  upload: (
    <path d="M12 16V4m0 0-4 4m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  check: <path d="m5 12 5 5L20 7" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />,
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </>
  ),
};

export default function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {shapes[name]}
    </svg>
  );
}
