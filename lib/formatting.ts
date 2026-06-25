import type { CSSProperties } from 'react';
import { ElementType } from './types';

export const ELEMENT_LABELS: Record<ElementType, string> = {
  'scene-heading': 'Scene Heading',
  'action': 'Action',
  'character': 'Character',
  'parenthetical': 'Parenthetical',
  'dialogue': 'Dialogue',
  'transition': 'Transition',
  'shot': 'Shot',
  'general': 'General',
};

export const ELEMENT_SHORTCUTS: Record<string, ElementType> = {
  '1': 'scene-heading',
  '2': 'action',
  '3': 'character',
  '4': 'parenthetical',
  '5': 'dialogue',
  '6': 'transition',
  '7': 'shot',
  '8': 'general',
};

// What type to create on Enter
export const ENTER_NEXT_TYPE: Record<ElementType, ElementType> = {
  'scene-heading': 'action',
  'action': 'action',
  'character': 'dialogue',
  'parenthetical': 'dialogue',
  'dialogue': 'action',
  'transition': 'scene-heading',
  'shot': 'action',
  'general': 'general',
};

// What type to switch to on Tab
export const TAB_NEXT_TYPE: Record<ElementType, ElementType> = {
  'scene-heading': 'action',
  'action': 'character',
  'character': 'parenthetical',
  'parenthetical': 'dialogue',
  'dialogue': 'action',
  'transition': 'shot',
  'shot': 'general',
  'general': 'scene-heading',
};

export function applyAutoFormat(type: ElementType, content: string): string {
  switch (type) {
    case 'scene-heading':
    case 'character':
    case 'transition':
    case 'shot':
      return content.toUpperCase();
    case 'parenthetical': {
      let c = content;
      if (c && !c.startsWith('(')) c = '(' + c;
      if (c && !c.endsWith(')')) c = c + ')';
      return c;
    }
    default:
      return content;
  }
}

// Approximate lines per page for page count
export const LINES_PER_PAGE = 55;

export function estimatePageCount(blocks: { type: ElementType; content: string }[]): number {
  let lines = 0;
  for (const block of blocks) {
    const textLines = block.content ? Math.ceil(block.content.length / 60) || 1 : 1;
    // Add spacing before certain elements
    if (block.type === 'scene-heading') lines += 2;
    else if (block.type === 'character') lines += 1;
    else if (block.type === 'transition') lines += 1;
    lines += textLines;
  }
  return Math.max(1, Math.ceil(lines / LINES_PER_PAGE));
}

// CSS classes for each element type in the editor (screen display)
export function getElementClasses(type: ElementType): string {
  const base =
    "w-full bg-zinc-900 outline-none resize-none font-courier text-[15px] leading-relaxed text-white caret-amber-400 overflow-hidden";
  switch (type) {
    case 'scene-heading':
      return `${base} uppercase font-bold tracking-wide`;
    case 'action':
      return `${base}`;
    case 'character':
      return `${base} uppercase text-amber-200`;
    case 'parenthetical':
      return `${base} italic text-gray-300`;
    case 'dialogue':
      return `${base} text-gray-100`;
    case 'transition':
      return `${base} uppercase text-right text-gray-300`;
    case 'shot':
      return `${base} uppercase font-semibold text-teal-300`;
    case 'general':
      return `${base} text-gray-500 italic`;
    default:
      return base;
  }
}

// Wrapper container styles for screenplay indentation (screen)
export function getElementContainerStyle(type: ElementType): CSSProperties {
  switch (type) {
    case 'scene-heading':
      return { marginLeft: 0, marginRight: 0 };
    case 'action':
      return { marginLeft: 0, marginRight: 0 };
    case 'character':
      return { marginLeft: '34%', marginRight: 0 };
    case 'parenthetical':
      return { marginLeft: '24%', marginRight: '24%' };
    case 'dialogue':
      return { marginLeft: '16%', marginRight: '16%' };
    case 'transition':
      return { marginLeft: 0, marginRight: 0 };
    case 'shot':
      return { marginLeft: 0, marginRight: 0 };
    case 'general':
      return { marginLeft: 0, marginRight: 0 };
    default:
      return {};
  }
}

// Vertical spacing (padding) above each element type
export function getElementSpacing(type: ElementType): string {
  switch (type) {
    case 'scene-heading':
      return 'pt-5';
    case 'character':
      return 'pt-4';
    case 'transition':
      return 'pt-3';
    case 'shot':
      return 'pt-3';
    default:
      return 'pt-1';
  }
}
