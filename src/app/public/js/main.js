import { getDomRefs, renderPrimary, renderRelated, toggleSkeleton } from './ui/render.js';
import { fetchVideoData } from './api/youtube.js';
import { extractVideoId } from './youtube/url.js';

const controller = { aborter: null };

function getRequestedVideoParam() {
  const params = new URLSearchParams(window.location.search);
  return params.get('v') || params.get('url') || 'eAxW7CvX5WI';
}

async function loadAndRender(input) {
  const refs = getDomRefs();
  const id = extractVideoId(input) || input;

  if (controller.aborter) {
    try {
      controller.aborter.abort();
    } catch {
      // Ignore errors when aborting previous request
    }
  }
  controller.aborter = new AbortController();

  toggleSkeleton(true, refs);
  try {
    const data = await fetchVideoData(input, controller.aborter.signal);
    renderPrimary(data, refs, id);
    renderRelated(data.related, refs);
  } catch {
    // Handle error by showing a user-friendly message
    const refs = getDomRefs();
    if (refs.primary) {
      refs.primary.innerHTML = '<div class="error">Failed to load video. Please try again.</div>';
    }
  } finally {
    toggleSkeleton(false, refs);
  }
}

// bootstrap
const requested = getRequestedVideoParam();
loadAndRender(requested);

// Simple search redirect: accept ID or URL and go to /watch?v=<id>
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
if (searchForm && searchInput) {
  searchForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const value = searchInput.value.trim();
    if (!value) return;
    const id = extractVideoId(value) || value;
    window.location.href = `/watch?v=${encodeURIComponent(id)}`;
  });
}
