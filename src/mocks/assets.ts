import type { Asset, AssetFolder, AssetType, ContentPiece } from '@/types';
import { agentOwner, OWNER_ADITYA } from '@/lib/constants';
import { DAY, iso, type Rng } from './rng';

const FOLDER_PLAN: { folder: AssetFolder; type: AssetType; count: number; names: string[] }[] = [
  { folder: 'raw', type: 'video', count: 14, names: ['A-cam talking head', 'Desk overhead', 'Studio walk', 'Screen capture'] },
  { folder: 'edits', type: 'video', count: 12, names: ['Rough cut', 'Final cut', 'Short cut 9x16'] },
  { folder: 'thumbnails', type: 'image', count: 12, names: ['Thumbnail option', 'Cover frame'] },
  { folder: 'broll', type: 'video', count: 10, names: ['Hands on keyboard', 'City timelapse', 'Monitor glow'] },
  { folder: 'audio', type: 'audio', count: 6, names: ['Music bed', 'Whoosh SFX', 'Room tone'] },
  { folder: 'brand', type: 'image', count: 6, names: ['Wordmark', 'Lower third', 'End card'] },
];

export function buildAssets(rng: Rng, now: number, content: ContentPiece[]): Asset[] {
  const assets: Asset[] = [];
  const withMedia = content.filter((c) => ['editing', 'repurposing', 'brand_qa', 'awaiting_approval', 'scheduled', 'live'].includes(c.stage));
  for (const plan of FOLDER_PLAN) {
    for (let i = 0; i < plan.count; i++) {
      const thumb = plan.type === 'audio' ? '/placeholder/audio.svg' : `/placeholder/thumb-${rng.int(1, 6)}.svg`;
      const linked = plan.folder !== 'brand' && plan.folder !== 'audio' && rng.next() > 0.35 ? [rng.pick(withMedia).id] : [];
      const isVideo = plan.type === 'video';
      const vertical = plan.folder === 'edits' && rng.next() > 0.4;
      assets.push({
        id: rng.id('ast'),
        folder: plan.folder,
        type: plan.type,
        name: `${rng.pick(plan.names)} ${String(i + 1).padStart(2, '0')}`,
        url: thumb,
        thumbUrl: thumb,
        durationSec: isVideo ? rng.int(6, 600) : plan.type === 'audio' ? rng.int(5, 180) : undefined,
        width: plan.type === 'audio' ? undefined : vertical ? 1080 : 1920,
        height: plan.type === 'audio' ? undefined : vertical ? 1920 : 1080,
        sizeBytes: isVideo ? rng.int(40, 2400) * 1_048_576 : rng.int(80, 4000) * 1024,
        sourceTool: plan.folder === 'raw' ? 'camera' : plan.folder === 'thumbnails' ? rng.pick(['canva', 'magnific'] as const) : rng.pick(['magnific', 'canva', 'upload', 'other'] as const),
        tags: rng.some(['hook', 'studio', 'client', 'ai', 'vertical', 'wide', 'final'], 1, 3),
        contentIds: linked,
        createdBy: plan.folder === 'raw' ? OWNER_ADITYA : agentOwner('editor'),
        createdAt: iso(now - rng.int(1, 60) * DAY),
      });
    }
  }
  // Mirror links onto content pieces.
  for (const a of assets) for (const cid of a.contentIds) content.find((c) => c.id === cid)?.assetIds.push(a.id);
  return assets;
}
