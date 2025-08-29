export interface Video {
  title: string;
  description?: string;
  thumbnail: string;
  channel: {
    name: string;
    avatar: string;
    subscribers: string;
    url: string;
  };
  views: string;
  likes?: string;
  comments?: number;
  duration: string;
  uploadedAt: Date | string;
}

export interface RelatedVideo {
  title: string;
  thumbnail: string;
  channel: {
    name: string;
  };
  url: string;
  views?: string;
  likes?: string;
  uploadedAt?: Date | string;
}

// Full payload returned by the video scraper (core video details + related list)
export interface VideoPayload {
  title: string;
  description?: string;
  thumbnail: string;
  uploadedAt: Date | string;
  duration: string;
  views: string;
  likes?: string;
  channel: Video['channel'];
  related: RelatedVideo[];
}
