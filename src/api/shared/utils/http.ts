import axios, { AxiosRequestConfig } from 'axios';

export const GET = async (url: string, config?: AxiosRequestConfig) => {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: 'CONSENT=YES+;',
        Referer: 'https://www.youtube.com/',
      },
      timeout: 15000,
      ...config,
    });
    return response.data;
  } catch (error) {
    // Re-throw the error with additional context
    throw new Error(
      `Failed to fetch from ${url}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
};

export default {
  GET,
};
