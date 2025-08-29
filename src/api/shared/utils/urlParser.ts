export const ytURLParser = (url: string) => {
  if (url.includes('.com') || url.includes('.be')) {
    if (url.startsWith('http')) {
      return url;
    } else {
      return `https://${url}`;
    }
  } else if (url.startsWith('/')) {
    return `https://www.youtube.com${url}`;
  } else if (url.startsWith('@') || url.startsWith('watch') || url.startsWith('channel')) {
    return `https://www.youtube.com/${url}`;
  }
  return `https://www.youtube.com/watch?v=${url}`;
};
