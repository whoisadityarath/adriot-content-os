import 'server-only';
import { NotImplementedError, type AgentRunner, type AssetGenerator, type FootageStorage, type NotionSync } from './types';

/** Notion: sync the content database. */
export const notion: NotionSync = {
  pushContent: async () => {
    throw new NotImplementedError('Notion sync');
  },
  pullContent: async () => {
    throw new NotImplementedError('Notion sync');
  },
};

/** Canva: designs and thumbnails. */
export const canva: AssetGenerator = {
  generateImage: async () => {
    throw new NotImplementedError('Canva');
  },
};

/** Magnific: image and video generation. */
export const magnific: AssetGenerator = {
  generateImage: async () => {
    throw new NotImplementedError('Magnific');
  },
};

/** Google Drive: footage storage. */
export const googleDrive: FootageStorage = {
  listFiles: async () => {
    throw new NotImplementedError('Google Drive');
  },
  upload: async () => {
    throw new NotImplementedError('Google Drive');
  },
};

/** Anthropic API: runs the agents. The API key is read on the server only. */
export const anthropic: AgentRunner = {
  run: () => {
    throw new NotImplementedError('Anthropic agent runner');
  },
};
