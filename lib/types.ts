export type ElementType =
  | 'scene-heading'
  | 'action'
  | 'character'
  | 'parenthetical'
  | 'dialogue'
  | 'transition'
  | 'shot'
  | 'general';

export type ScreenplayFormat = 'feature' | 'tv-episode' | 'short';

export interface Block {
  id: string;
  type: ElementType;
  content: string;
}

export interface Screenplay {
  id: string;
  title: string;
  author: string;
  format: ScreenplayFormat;
  blocks: Block[];
  createdAt: string;
  updatedAt: string;
}
