import type { CheerioAPI, Cheerio } from 'cheerio';

export const BASE_YOUTUBE_URL = 'https://www.youtube.com';

export function normalizeSpaces(input: string): string {
  return (input || '')
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getText($: CheerioAPI, root: Cheerio<any> | null, selector: string): string {
  const selection = root ? root.find(selector) : $(selector);
  return normalizeSpaces(selection.first().text());
}

export function getAttr(
  $: CheerioAPI,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  root: Cheerio<any> | null,
  selector: string,
  attr: string,
): string {
  const selection = root ? root.find(selector) : $(selector);
  const value = selection.first().attr(attr) || '';
  return normalizeSpaces(value);
}

export function toAbsoluteYouTubeUrl(relativeOrAbsolute: string): string {
  if (!relativeOrAbsolute) return '';
  if (/^https?:\/\//i.test(relativeOrAbsolute)) return relativeOrAbsolute;
  return `${BASE_YOUTUBE_URL}${relativeOrAbsolute}`;
}
