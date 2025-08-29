export function extractVideoId(value) {
  try {
    if (!value) return null;
    if (/^[a-zA-Z0-9_-]{6,}$/.test(value)) return value; // bare ID
    const u = new URL(
      value.startsWith('http') ? value : `https://www.youtube.com/watch?v=${value}`,
    );
    const v = u.searchParams.get('v');
    if (v) return v;
    const parts = u.pathname.split('/').filter(Boolean);
    if (u.hostname.includes('youtu.be') && parts[0]) return parts[0];
    const shorts = parts.indexOf('shorts');
    if (shorts >= 0 && parts[shorts + 1]) return parts[shorts + 1];
    const embed = parts.indexOf('embed');
    if (embed >= 0 && parts[embed + 1]) return parts[embed + 1];
  } catch {
    // Ignore URL parsing errors and return null
  }
  return null;
}

export function toWatchUrl(id) {
  return id ? `https://www.youtube.com/watch?v=${id}` : '';
}

export function toEmbedUrl(id) {
  if (!id) return '';
  const params = new URLSearchParams({ autoplay: '1', mute: '1', playsinline: '1' });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}
