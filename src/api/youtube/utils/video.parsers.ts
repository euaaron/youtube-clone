import type { CheerioAPI } from 'cheerio';
import { normalizeSpaces, toAbsoluteYouTubeUrl } from '../../shared/utils/dom';
import type { RelatedVideo } from '../../shared/models/video.model';

export interface PrimaryVideoDetails {
  title: string;
  description: string;
  thumbnail: string;
  uploadDate: string;
  duration: string;
  views: string;
  likes: string;
  channelName: string;
  channelUrl: string;
  channelAvatar: string;
  subscribers: string;
}

export function parsePrimaryVideo($: CheerioAPI): PrimaryVideoDetails {
  const title = $('meta[name="title"]').attr('content') || '';
  const description = $('meta[name="description"]').attr('content') || '';
  const thumbnail = $('link[itemprop="thumbnailUrl"]').attr('href') || '';
  const uploadDate = $('meta[itemprop="uploadDate"]').attr('content') || '';
  const duration = $('meta[itemprop="duration"]').attr('content') || '';

  const extractViewsFromTooltip = (): string => {
    const tooltipText = normalizeSpaces(
      $('#ytd-watch-info-text tp-yt-paper-tooltip #tooltip').text(),
    );
    if (!tooltipText) return '';
    const leftSide = tooltipText.split('•')[0]?.trim();
    return leftSide || '';
  };
  const extractViewsFromInfo = (): string => {
    const info = normalizeSpaces(
      $('#ytd-watch-info-text #info').text() || $('ytd-watch-info-text #info').text(),
    );
    if (!info) return '';
    const match = info.match(/(.+?(visualiza[cç][õo]es|view[s]))/i);
    if (match) return normalizeSpaces(match[1]);
    const pre = info.split(/há|ago|vor|il y a|tem|·|•/i)[0];
    return normalizeSpaces(pre);
  };
  const views = extractViewsFromTooltip() || extractViewsFromInfo() || '0';

  const likes =
    $('like-button-view-model[class="ytLikeButtonViewModelHost"]').first().text() || '0';

  const owner = $('#owner ytd-video-owner-renderer');
  const channelHref = owner.find('a.yt-simple-endpoint').attr('href') || '';
  const channelUrl = toAbsoluteYouTubeUrl(channelHref);
  const channelAvatar =
    owner.find('#avatar img#img').attr('src') || owner.find('#avatar img').attr('src') || '';
  const channelName =
    normalizeSpaces(owner.find('ytd-channel-name #text a').text()) ||
    normalizeSpaces(owner.find('ytd-channel-name #text').attr('title') || '') ||
    normalizeSpaces(owner.find('ytd-channel-name tp-yt-paper-tooltip #tooltip').text()) ||
    '';
  const subscribers = normalizeSpaces(owner.find('#owner-sub-count').text()) || '0';

  return {
    title,
    description,
    thumbnail,
    uploadDate,
    duration,
    views,
    likes,
    channelName,
    channelUrl,
    channelAvatar,
    subscribers,
  };
}

function extractYouTubeVideoId(href: string): string | null {
  if (!href) return null;
  try {
    const absolute = toAbsoluteYouTubeUrl(href);
    const u = new URL(absolute);
    // Standard watch URL
    const v = u.searchParams.get('v');
    if (v) return v;
    const host = u.hostname.toLowerCase();
    const parts = u.pathname.split('/').filter(Boolean);
    // youtu.be/<id>
    if (host.includes('youtu.be') && parts[0]) return parts[0];
    // /shorts/<id>
    const si = parts.indexOf('shorts');
    if (si >= 0 && parts[si + 1]) return parts[si + 1];
    // /embed/<id>
    const ei = parts.indexOf('embed');
    if (ei >= 0 && parts[ei + 1]) return parts[ei + 1];
    // /live/<id>
    const li = parts.indexOf('live');
    if (li >= 0 && parts[li + 1]) return parts[li + 1];
    // Fallback regex for v param in raw string
    const m = href.match(/[?&]v=([a-zA-Z0-9_-]{6,})/);
    if (m?.[1]) return m[1];
  } catch {
    // ignore
  }
  return null;
}

export function parseRelatedVideos($: CheerioAPI): RelatedVideo[] {
  const related: RelatedVideo[] = [];
  const lockups = $('ytd-item-section-renderer #contents yt-lockup-view-model');
  const collection = lockups.length ? lockups : $('yt-lockup-view-model');
  collection.each((index, element) => {
    const item = $(element);
    const titleAnchor = item.find('a.yt-lockup-metadata-view-model__title').first();
    const href =
      titleAnchor.attr('href') ||
      item.find('a.yt-lockup-view-model__content-image').attr('href') ||
      '';
    const videoId = extractYouTubeVideoId(href);
    const url = videoId ? `/watch?v=${videoId}` : toAbsoluteYouTubeUrl(href);
    const title =
      normalizeSpaces(titleAnchor.text()) || normalizeSpaces(titleAnchor.attr('aria-label') || '');
    const thumbnail =
      item.find('.ytThumbnailViewModelImage img').attr('src') || item.find('img').attr('src') || '';

    const metaRows = item.find('.yt-content-metadata-view-model__metadata-row');
    const channelName = normalizeSpaces(metaRows.eq(0).text());
    let viewsText = '';
    let uploadedAt = '';
    if (metaRows.length > 1) {
      const combined = normalizeSpaces(metaRows.eq(1).text());
      const parts = combined.split('•').map((part) => part.trim());
      viewsText = parts[0] || '';
      uploadedAt = parts[1] || '';
    }

    if (title && url) {
      related.push({
        title,
        thumbnail: normalizeSpaces(thumbnail),
        channel: { name: channelName },
        url,
        views: viewsText,
        uploadedAt,
      });
    }
  });
  return related.slice(0, 10);
}
