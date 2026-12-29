import type { ProjectMeta } from './data/portfolioData';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
  isOfflineInfo?: boolean;
}

export interface Project extends ProjectMeta {
  image: string;
  video?: string;
  videoAlpha?: string;
  videoPoster?: string;
}
