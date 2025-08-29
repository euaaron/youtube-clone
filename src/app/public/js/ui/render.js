import { createEl, qs, qsa, setText } from '../utils/dom.js';
import { toEmbedUrl } from '../youtube/url.js';
import { toRelativeTime } from '../utils/time.js';
import { buildDownloadUrl } from '../api/youtube.js';

export function getDomRefs() {
  return {
    player: qs('.player'),
    iframe: qs('#youtube-video'),
    title: qs('#video-title'),
    channel: {
      name: qs('#channel-name'),
      avatar: qs('#channel-info img'),
      subscribers: qs('#subscriber-count'),
      subscribeBtn: qs('#subscribe-button'),
    },
    meta: {
      viewsPublished: qs('#views-published'),
      likeCount: qs('#like-count'),
    },
    downloadBtn: qs('#download-button'),
    related: qs('#related-videos-list'),
    relatedHeading: qs('#related-videos h2'),
    description: qs('#description'),
  };
}

export function toggleSkeleton(on, refs) {
  document.body.classList.toggle('loading', !!on);
  const targets = [
    refs.title,
    refs.channel.name,
    refs.channel.avatar,
    refs.channel.subscribers,
    refs.meta.viewsPublished,
    refs.player,
    refs.relatedHeading,
    ...qsa('#video-controls button'),
    ...qsa('#related-videos-list li .thumbnail'),
    ...qsa('#related-videos-list li .related-video-info h3'),
    ...qsa('#related-videos-list li .related-video-info small'),
  ];
  targets.forEach((t) => t && t.classList.toggle('skeleton', !!on));
}

export function renderPrimary(data, refs, videoId) {
  setText(refs.title, data.title);
  setText(refs.channel.name, data.channel?.name);
  if (refs.channel.subscribeBtn && data.channel?.name) refs.channel.subscribeBtn.hidden = false;
  if (refs.channel.avatar && data.channel?.avatar) refs.channel.avatar.src = data.channel.avatar;
  setText(refs.channel.subscribers, data.channel?.subscribers);
  setText(refs.description, data.description);
  setText(refs.meta.likeCount, data.likes);

  const relative = toRelativeTime(data.uploadedAt);
  const published = relative
    ? `published ${relative}`
    : data.uploadedAt
      ? `published ${data.uploadedAt}`
      : '';
  const meta = [data.views || '', published].filter(Boolean).join(' • ');
  setText(refs.meta.viewsPublished, meta);

  const embed = toEmbedUrl(videoId);
  if (embed) {
    if (!refs.iframe) {
      const iframe = createEl('iframe', {
        id: 'youtube-video',
        title: 'YouTube video player',
        allow:
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        referrerPolicy: 'strict-origin-when-cross-origin',
      });
      iframe.allowFullscreen = true;
      refs.player && refs.player.appendChild(iframe);
      refs.iframe = iframe;
    }
    refs.iframe.src = embed;
  }

  // Add download functionality
  if (refs.downloadBtn) {
    refs.downloadBtn.onclick = () => {
      // Try to get video ID from multiple sources
      let currentVideoId = videoId;

      // If videoId is not available, try to extract from iframe src
      if (!currentVideoId && refs.iframe?.src) {
        const embedMatch = refs.iframe.src.match(/\/embed\/([a-zA-Z0-9_-]+)/);
        if (embedMatch) {
          currentVideoId = embedMatch[1];
        }
      }

      // If still no video ID, try to extract from page URL
      if (!currentVideoId) {
        const urlParams = new URLSearchParams(window.location.search);
        currentVideoId = urlParams.get('v');
      }

      if (!currentVideoId) {
        // Show error message to user
        const errorMsg = document.createElement('div');
        errorMsg.textContent = 'Unable to determine video ID for download';
        errorMsg.style.cssText =
          'position: fixed; top: 20px; right: 20px; background: #f44336; color: white; padding: 10px; border-radius: 4px; z-index: 1000;';
        document.body.appendChild(errorMsg);
        setTimeout(() => document.body.removeChild(errorMsg), 3000);
        return;
      }

      // Create download URL and trigger download
      const downloadUrl = buildDownloadUrl(currentVideoId);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
  }
}

export function renderRelated(list, refs) {
  if (!refs.related) return;
  refs.related.innerHTML = '';
  (list || []).forEach((rv) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="${rv.url}">
        <div class="thumbnail">
          <img src="${rv.thumbnail}" alt="${rv.title}" />
          <small>${rv.duration || ''}</small>
        </div>
        <div class="related-video-info">
          <h3>${rv.title}</h3>
          <small>${rv.channel?.name || ''}</small>
          <small>${[rv.views, rv.uploadedAt].filter(Boolean).join(' • ')}</small>
        </div>
      </a>
    `;
    refs.related.appendChild(li);
  });
}
