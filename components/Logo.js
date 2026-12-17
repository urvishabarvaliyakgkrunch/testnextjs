// Brand mark. Shows the custom logo (set in Admin > Settings) or the built-in "sprout" emblem.
export default function Logo({ url }) {
  if (url) {
    return (
      <span className="logo custom">
        <img src={url} alt="Logo" />
      </span>
    );
  }
  return (
    <span className="logo mark" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <defs>
          <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#13806a" />
            <stop offset="1" stopColor="#083a30" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#lg-bg)" />
        <circle cx="32" cy="32" r="25.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <path d="M32 49V31" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M32 38C20 38 14 30 14 20c11 0 18 6 18 18z" fill="#fff" />
        <path d="M32 31c0-10 6-17 18-17 0 11-6 17-18 17z" fill="#ff8a4c" />
        <path d="M23 49h18" stroke="rgba(255,255,255,0.65)" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}
