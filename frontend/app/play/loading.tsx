/* Route-level loading shell. It uses the app tokens, so the first paint of the
   game route matches the marketplace instead of the game palette. */
export default function PlayLoading() {
  return (
    <div className="container rv" style={{ maxWidth: 560, paddingBlock: 64 }} aria-busy="true">
      <div className="play-loading" role="status" aria-live="polite">
        <span className="play-loading-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="ic lg" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            <path d="M6 12h4l2-5 2 10 2-5h2" />
            <rect x="2" y="4" width="20" height="16" rx="6" />
          </svg>
        </span>
        <p className="rv-empty">جم‌پلی در حال بارگذاری…</p>
      </div>
    </div>
  );
}
