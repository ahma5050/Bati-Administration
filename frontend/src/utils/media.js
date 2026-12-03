export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Keep in-memory previews and inline data URIs untouched
  if (trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  const normalized = trimmed.replace(/\\/g, '/');
  const configuredOrigin = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');
  const backendOrigin =
    configuredOrigin ||
    (import.meta.env.DEV
      ? `${window.location.protocol}//${window.location.hostname}:5000`
      : window.location.origin);

  if (/^https?:\/\//i.test(normalized)) {
    return normalized.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1):5000/i,
      backendOrigin
    );
  }

  return `${backendOrigin}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
}