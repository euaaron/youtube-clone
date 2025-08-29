import { Video } from './video.model';

export interface YouTubeChannel {
  id: string;
  name: string;
  description: string;
  picture: string;
  header: string;
  subscribers: number;
  videos?: Video[];
}
