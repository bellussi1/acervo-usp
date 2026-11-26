const PROD_HOST = 'acervousp.bellussi.dev';
const ENDPOINT = '/api/ev';

interface EventPayload {
  ev:
    | 'visit'
    | 'search'
    | 'publisher'
    | 'pdf'
    | 'share_link'
    | 'copy_text'
    | 'promo'
    | 'wish_add'
    | 'book_open'
    | 'route_mode'
    | 'map_open';
  label?: string;
  val?: number;
  device?: string;
  ref?: string;
  utm?: string;
}

function isProd(): boolean {
  return typeof window !== 'undefined' && window.location.hostname === PROD_HOST;
}

function send(payload: EventPayload): void {
  if (!isProd()) return;
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore telemetry failures
  }
}

function detectDevice(): string {
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    return 'tablet';
  }
  if (/Mobi|Android|iPhone|iPod/i.test(ua) || window.innerWidth <= 768) {
    return 'mobile';
  }
  return 'desktop';
}

function readExternalReferer(): string {
  try {
    if (!document.referrer) return '';
    const host = new URL(document.referrer).hostname.toLowerCase();
    return host === PROD_HOST ? '' : host.slice(0, 80);
  } catch {
    return '';
  }
}

function readUtm(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const parts = [
      params.get('utm_source')?.trim(),
      params.get('utm_medium')?.trim(),
      params.get('utm_campaign')?.trim(),
    ].filter(Boolean);
    return parts.join('/').slice(0, 80);
  } catch {
    return '';
  }
}

export function trackVisit(): void {
  if (!isProd()) return;
  try {
    if (window.sessionStorage.getItem('ev-v')) return;
    window.sessionStorage.setItem('ev-v', '1');
  } catch {
    // sessionStorage unavailable
  }

  let initialPublisher = '';
  try {
    initialPublisher = new URLSearchParams(window.location.search).get('editora')?.trim() ?? '';
  } catch {
    initialPublisher = '';
  }

  send({
    ev: 'visit',
    label: initialPublisher.slice(0, 80),
    device: detectDevice(),
    ref: readExternalReferer(),
    utm: readUtm(),
  });
}

export function trackEvent(
  ev: Exclude<EventPayload['ev'], 'visit'>,
  label = '',
  val = 0,
): void {
  send({
    ev,
    label: label.trim().slice(0, 80),
    val: Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0,
  });
}
