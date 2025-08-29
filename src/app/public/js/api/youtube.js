import { extractVideoId, toWatchUrl } from '../youtube/url.js';

export function buildApiUrl(input) {
  const id = extractVideoId(input) || input;
  const watch = toWatchUrl(id);
  const api = new URL('/api/youtube', window.location.origin);
  api.searchParams.set('url', watch);
  return api.toString();
}

export function buildDownloadUrl(input) {
  const id = extractVideoId(input) || input;
  const watch = toWatchUrl(id);
  const api = new URL('/api/youtube/download', window.location.origin);
  api.searchParams.set('url', watch);
  return api.toString();
}

export async function fetchVideoData(input, signal) {
  const url = buildApiUrl(input);
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload = await res.json();
  return payload?.content || payload;
}
