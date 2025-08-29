import { Router, Request, Response } from 'express';
import { ytURLParser } from '../shared/utils/urlParser';
import { VideoScraper } from './video/video.scrapper';
import youtubedl from 'youtube-dl-exec';

export const YoutubeRouter = Router();

YoutubeRouter.get('/', async (req: Request, res: Response) => {
  const url = ytURLParser(req.query.url as string);
  const data = await VideoScraper(url);
  res.json({ url, content: data });
});

YoutubeRouter.get('/download', async (req: Request, res: Response) => {
  try {
    const inputUrl = req.query.url as string;

    const videoUrl = ytURLParser(inputUrl);

    if (!videoUrl) {
      return res.status(400).json({ error: 'Invalid or missing video URL' });
    }

    // Get video info first to set proper headers
    const videoInfo = await youtubedl(videoUrl, {
      dumpJson: true,
      noWarnings: true,
      callHome: false,
      preferFreeFormats: true,
    });

    // Handle the video info response
    const info = typeof videoInfo === 'string' ? JSON.parse(videoInfo) : videoInfo;
    const title = (info.title || 'video').replace(/[^\w\s-]/g, '');
    const filename = `${title}.mp4`;

    // Set headers for file download
    res.header('Content-Disposition', `attachment; filename="${filename}"`);
    res.header('Content-Type', 'video/mp4');

    // Stream the video directly to response
    const downloadProcess = youtubedl.exec(
      videoUrl,
      {
        output: '-',
        format: 'best[height<=720]', // Limit quality to avoid huge files
        noWarnings: true,
        callHome: false,
        preferFreeFormats: true,
      },
      {
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );

    if (downloadProcess.stdout) {
      downloadProcess.stdout.pipe(res);
    } else {
      return res.status(500).json({ error: 'Failed to start download process' });
    }

    // Handle process errors
    downloadProcess.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Download process failed' });
      }
    });

    downloadProcess.on('exit', (code) => {
      if (code !== 0 && !res.headersSent) {
        res.status(500).json({ error: 'Download failed' });
      }
    });
  } catch {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to process download request' });
    }
  }
});

export default { YoutubeRouter };
