// TEMPORARY RENDER-TIME CLEANUP HELPER:
// This helper can be removed once legacy brand names and dummy phone numbers
// are updated directly inside the MongoDB `contents` collection via Admin.

export function formatWhatsAppDisplay(rawWhatsapp) {
  if (typeof rawWhatsapp !== 'string') return '';
  const trimmed = rawWhatsapp.trim();
  if (!trimmed) return '';
  // Format +923228495401 cleanly as +92 322 8495401 when unspaced
  const pkCompact = trimmed.match(/^\+92(\d{3})(\d{7})$/);
  if (pkCompact) {
    return `+92 ${pkCompact[1]} ${pkCompact[2]}`;
  }
  return trimmed;
}

export function getWhatsAppUrl(rawWhatsapp, message = '') {
  const digits =
    typeof rawWhatsapp === 'string' ? rawWhatsapp.replace(/\D/g, '') : '';
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function cleanBrandAndContactText(text, settingsWhatsapp) {
  if (typeof text !== 'string' || !text) return text || '';

  let cleaned = text
    .replace(/S\s*(?:&amp;|&|\.)?\s*S\s*Kids\s+Furniture/gi, 'HappyBunk Kids Furniture')
    .replace(/S\.\s*Kids\s+Furniture/gi, 'HappyBunk Kids Furniture')
    .replace(/S\s+Kids\s+Furniture/gi, 'HappyBunk Kids Furniture')
    .replace(/S\s*(?:&amp;|&|\.)\s*S\s*Kids/gi, 'HappyBunk')
    .replace(/S\.\s*Kids\b/gi, 'HappyBunk');

  const displayNumber = formatWhatsAppDisplay(settingsWhatsapp);
  if (displayNumber) {
    // Replace only known dummy variants (+92 300 1234567 / 0300-1234567 / compact variants)
    cleaned = cleaned.replace(
      /(?:\+92[\s-]?|0)300[\s-]?123[\s-]?4567\b/g,
      displayNumber
    );
  }

  return cleaned;
}

export function isKnownBrokenLocalContentImage(url) {
  if (typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('blob:') ||
    /\/images\/(bunk-bed|car-bed|baby-cot|almary|single-bed)-[12]\.(jpg|webp)$/i.test(trimmed) ||
    trimmed === '/images/placeholder.jpg'
  );
}
