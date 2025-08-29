import { load } from 'cheerio';
import puppeteer from 'puppeteer';

import { VideoPayload } from '../../shared/models/video.model';
import { parsePrimaryVideo, parseRelatedVideos } from '../utils/video.parsers';

export const VideoScraper = async (url: string): Promise<VideoPayload> => {
  const browser = await puppeteer.launch({
    headless: true,
    acceptInsecureCerts: true,
    defaultViewport: { width: 1920, height: 1080 },
  });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: 'networkidle2' });
  const html = await page.content();
  await browser.close();

  const $ = load(html);

  const primary = parsePrimaryVideo($);
  const related = parseRelatedVideos($);

  return {
    title: primary.title,
    description: primary.description,
    thumbnail: primary.thumbnail,
    uploadedAt: primary.uploadDate,
    duration: primary.duration,
    views: primary.views,
    likes: primary.likes,
    channel: {
      name: primary.channelName,
      url: primary.channelUrl,
      avatar: primary.channelAvatar,
      subscribers: primary.subscribers,
    },
    related,
  };
};
