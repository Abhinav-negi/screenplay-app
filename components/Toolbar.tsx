'use client';

import React from 'react';
import { ElementType } from '@/lib/types';
import { ELEMENT_LABELS } from '@/lib/formatting';

interface ToolbarProps {
  activeType: ElementType;
  onTypeChange: (type: ElementType) => void;
}

const TYPES: { type: ElementType; shortcut: string }[] = [
  { type: 'scene-heading', shortcut: '⌃1' },
  { type: 'action', shortcut: '⌃2' },
  { type: 'character', shortcut: '⌃3' },
  { type: 'parenthetical', shortcut: '⌃4' },
  { type: 'dialogue', shortcut: '⌃5' },
  { type: 'transition', shortcut: '⌃6' },
  { type: 'shot', shortcut: '⌃7' },
  { type: 'general', shortcut: '⌃8' },
];

const TYPE_COLORS: Record<ElementType, string> = {
  'scene-heading': 'text-sky-400 border-sky-400',
  'action': 'text-white border-white',
  'character': 'text-amber-300 border-amber-300',
  'parenthetical': 'text-gray-400 border-gray-400',
  'dialogue': 'text-gray-200 border-gray-200',
  'transition': 'text-purple-400 border-purple-400',
  'shot': 'text-teal-400 border-teal-400',
  'general': 'text-gray-500 border-gray-500',
};

const TYPE_ACTIVE_BG: Record<ElementType, string> = {
  'scene-heading': 'bg-sky-900/40',
  'action': 'bg-zinc-700/60',
  'character': 'bg-amber-900/40',
  'parenthetical': 'bg-zinc-700/40',
  'dialogue': 'bg-zinc-700/50',
  'transition': 'bg-purple-900/40',
  'shot': 'bg-teal-900/40',
  'general': 'bg-zinc-800/40',
};

export default function Toolbar({ activeType, onTypeChange }: ToolbarProps) {
  return (
    <aside className="fixed left-0 top-0 h-full w-52 bg-zinc-900 border-r border-zinc-800 flex flex-col pt-16 z-10">
      <div className="px-3 mb-4">
        <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-semibold mb-2">
          Element Type
        </p>
      </div>

      <nav className="flex-1 px-2 space-y-0.5">
        {TYPES.map(({ type, shortcut }) => {
          const isActive = activeType === type;
          const colorClass = TYPE_COLORS[type];
          return (
            <button
              key={type}
              onClick={() => onTypeChange(type)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-left transition-all
                ${isActive
                  ? `${TYPE_ACTIVE_BG[type]} ${colorClass} border-l-2`
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 border-l-2 border-transparent'
                }`}
            >
              <span className={`text-[13px] font-medium ${isActive ? '' : 'border-transparent'}`}>
                {ELEMENT_LABELS[type]}
              </span>
              <span className="text-[10px] text-zinc-600 font-mono">{shortcut}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-zinc-800">
        <p className="text-zinc-600 text-[10px] leading-relaxed">
          <span className="text-zinc-500">Tab</span> — cycle type<br />
          <span className="text-zinc-500">Enter</span> — next element<br />
          <span className="text-zinc-500">⌃1–8</span> — set type
        </p>
      </div>
    </aside>
  );
}
