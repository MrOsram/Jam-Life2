/** Only accept internal navigation; never forward credentials or external URLs. */
export function internalPath(raw: string | null, fallback = '/panel') {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || /[\\\s]/.test(raw)) return fallback;
  try {
    const url = new URL(raw, 'https://internal.invalid');
    const decoded = decodeURIComponent(url.pathname);
    if (url.origin !== 'https://internal.invalid' || decoded.startsWith('//') || decoded.includes('\\') ||
        Array.from(decoded).some(c => c.charCodeAt(0) < 32)) return fallback;
    return url.pathname + url.search + url.hash;
  } catch { return fallback; }
}

const day = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'});
export function businessDay(date: Date) {
  return Number.isFinite(date.getTime()) ? day.format(date) : null;
}

const leagues = [
  [0,'جوانه'], [200,'نخلستان'], [500,'چشمه'], [900,'کوهستان'], [1400,'دژ جم'], [2000,'قلهٔ جم'],
] as const;
export function leagueProgress(cups:number) {
  const i = leagues.findIndex(([min])=>cups<min);
  const [base,name] = leagues[i<0 ? leagues.length-1 : Math.max(0,i-1)];
  const next = leagues[i];
  return {name,next:next?.[1], remaining:next ? next[0]-cups : 0,
    percent:next ? Math.floor(100*(cups-base)/(next[0]-base)) : 100};
}
