const HTML_TAG_REGEX = /<\/?[a-z!][^>]*>/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isHoneypotTriggered(body) {
  return typeof body?.contact_ref === 'string' && body.contact_ref.trim().length > 0;
}

export function hasHtmlTags(value) {
  return typeof value === 'string' && HTML_TAG_REGEX.test(value);
}

export function normalizePhoneDigits(phone) {
  if (typeof phone !== 'string') return '';
  return phone.trim().replace(/[\s\-().]/g, '');
}

export function isValidPhone(phone) {
  const compact = normalizePhoneDigits(phone);
  return /^\+?\d{10,15}$/.test(compact);
}

export function isValidOptionalEmail(email) {
  if (email === undefined || email === null || String(email).trim() === '') {
    return true;
  }
  const trimmed = String(email).trim();
  return trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}
