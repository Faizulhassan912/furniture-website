const MAPS_LINK_ERROR =
  'Google Maps link must use https:// and be on google.com/maps, maps.google.com, maps.app.goo.gl, or goo.gl/maps.';

const MAPS_EMBED_ERROR =
  'Google Maps embed must be an https://www.google.com/maps/embed... URL (or an <iframe> containing one).';

export function validateMapsLink(raw) {
  if (raw === undefined || raw === null) {
    return { valid: true, value: '' };
  }
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: MAPS_LINK_ERROR };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: '' };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, value: '', error: MAPS_LINK_ERROR };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, value: '', error: MAPS_LINK_ERROR };
  }

  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.toLowerCase();

  const isAllowed =
    ((host === 'google.com' || host === 'www.google.com') &&
      (pathname === '/maps' || pathname.startsWith('/maps/'))) ||
    host === 'maps.google.com' ||
    host === 'maps.app.goo.gl' ||
    ((host === 'goo.gl' || host === 'www.goo.gl') &&
      (pathname === '/maps' || pathname.startsWith('/maps/')));

  if (!isAllowed) {
    return { valid: false, value: '', error: MAPS_LINK_ERROR };
  }

  return { valid: true, value: parsed.toString() };
}

export function extractAndValidateMapsEmbed(raw) {
  if (raw === undefined || raw === null) {
    return { valid: true, value: '' };
  }
  if (typeof raw !== 'string') {
    return { valid: false, value: '', error: MAPS_EMBED_ERROR };
  }

  let candidate = raw.trim();
  if (!candidate) {
    return { valid: true, value: '' };
  }

  if (/<\s*iframe\b/i.test(candidate)) {
    const srcMatch = candidate.match(/\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!srcMatch) {
      return { valid: false, value: '', error: MAPS_EMBED_ERROR };
    }
    candidate = (srcMatch[1] || srcMatch[2] || '').replace(/&amp;/g, '&').trim();
  } else if (/[<>]/.test(candidate)) {
    return { valid: false, value: '', error: MAPS_EMBED_ERROR };
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, value: '', error: MAPS_EMBED_ERROR };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, value: '', error: MAPS_EMBED_ERROR };
  }

  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.toLowerCase();
  if (host !== 'www.google.com' || !pathname.startsWith('/maps/embed')) {
    return { valid: false, value: '', error: MAPS_EMBED_ERROR };
  }

  return { valid: true, value: parsed.toString() };
}

export function getDirectionsUrl(siteSettings = {}) {
  const linkCheck = validateMapsLink(siteSettings?.mapsLink);
  if (linkCheck.valid && linkCheck.value) {
    return linkCheck.value;
  }
  const address =
    typeof siteSettings?.address === 'string' && siteSettings.address.trim()
      ? siteSettings.address.trim()
      : 'Lahore, Pakistan';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
