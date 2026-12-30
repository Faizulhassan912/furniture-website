export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'name-asc', label: 'Alphabetical: A to Z' },
  { value: 'name-desc', label: 'Alphabetical: Z to A' },
];

export function sanitizeNumericInput(val) {
  return val.replace(/[^0-9]/g, '');
}

export function scrollChipHorizontally(container, chipEl) {
  if (!container || !chipEl) return;
  if (container.scrollWidth <= container.clientWidth) return;

  const containerRect = container.getBoundingClientRect();
  const chipRect = chipEl.getBoundingClientRect();
  const targetLeft =
    container.scrollLeft +
    (chipRect.left - containerRect.left) -
    container.clientWidth / 2 +
    chipRect.width / 2;
  const clampedLeft = Math.max(
    0,
    Math.min(targetLeft, container.scrollWidth - container.clientWidth)
  );
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  container.scrollTo({
    left: clampedLeft,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}
