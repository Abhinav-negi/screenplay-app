'use client';

import React, { useRef, useEffect, KeyboardEvent } from 'react';
import { Block, ElementType } from '@/lib/types';
import {
  getElementClasses,
  getElementContainerStyle,
  getElementSpacing,
  ELEMENT_LABELS,
} from '@/lib/formatting';

interface ElementBlockProps {
  block: Block;
  isActive: boolean;
  onUpdate: (id: string, content: string) => void;
  onTypeChange: (id: string, type: ElementType) => void;
  onEnter: (id: string, cursorPos: number) => void;
  onBackspaceAtStart: (id: string) => void;
  onFocus: (id: string) => void;
  onArrowUp: (id: string) => void;
  onArrowDown: (id: string) => void;
  registerRef: (id: string, el: HTMLTextAreaElement | null) => void;
}

export default function ElementBlock({
  block,
  isActive,
  onUpdate,
  onTypeChange,
  onEnter,
  onBackspaceAtStart,
  onFocus,
  onArrowUp,
  onArrowDown,
  registerRef,
}: ElementBlockProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Register/unregister ref with parent
  useEffect(() => {
    registerRef(block.id, taRef.current);
    return () => registerRef(block.id, null);
  }, [block.id, registerRef]);

  // Auto-resize textarea on content change
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [block.content]);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    const ta = taRef.current!;
    const pos = ta.selectionStart;

    // Ctrl+1..7 → set element type
    if (e.ctrlKey && !e.shiftKey && !e.altKey) {
      const num = e.key;
      const map: Record<string, ElementType> = {
        '1': 'scene-heading', '2': 'action', '3': 'character',
        '4': 'parenthetical', '5': 'dialogue', '6': 'transition', '7': 'shot', '8': 'general',
      };
      if (map[num]) {
        e.preventDefault();
        onTypeChange(block.id, map[num]);
        return;
      }
    }

    // Tab → cycle element type
    if (e.key === 'Tab') {
      e.preventDefault();
      const cycle: ElementType[] = [
        'scene-heading', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'shot', 'general',
      ];
      const idx = cycle.indexOf(block.type);
      const next = cycle[(idx + 1) % cycle.length];
      onTypeChange(block.id, next);
      return;
    }

    // Enter → create next block
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onEnter(block.id, pos);
      return;
    }

    // Backspace at start → merge or delete
    if (e.key === 'Backspace' && pos === 0 && ta.selectionEnd === 0) {
      e.preventDefault();
      onBackspaceAtStart(block.id);
      return;
    }

    // Arrow up at line 0
    if (e.key === 'ArrowUp') {
      const lines = ta.value.slice(0, pos).split('\n');
      if (lines.length === 1) {
        e.preventDefault();
        onArrowUp(block.id);
      }
    }

    // Arrow down at last line
    if (e.key === 'ArrowDown') {
      const afterCursor = ta.value.slice(pos);
      if (!afterCursor.includes('\n')) {
        e.preventDefault();
        onArrowDown(block.id);
      }
    }
  }

  function handleInput() {
    const ta = taRef.current!;
    onUpdate(block.id, ta.value);
  }

  const typeAccent: Record<ElementType, string> = {
    'scene-heading': 'ring-sky-600/50',
    'action': 'ring-zinc-600/50',
    'character': 'ring-amber-500/50',
    'parenthetical': 'ring-zinc-600/40',
    'dialogue': 'ring-zinc-600/40',
    'transition': 'ring-purple-600/50',
    'shot': 'ring-teal-600/50',
    'general': 'ring-zinc-700/40',
  };

  return (
    <div
      className={`relative group ${getElementSpacing(block.type)}`}
      onClick={() => taRef.current?.focus()}
    >
      {/* Element type label (shows on hover / when active) */}
      <div
        className={`absolute -left-32 top-0 text-[10px] font-mono pr-2 pt-0.5 transition-opacity duration-150
          ${isActive ? 'opacity-60' : 'opacity-0 group-hover:opacity-30'} text-zinc-500 text-right w-28`}
      >
        {ELEMENT_LABELS[block.type]}
      </div>

      <div
        style={getElementContainerStyle(block.type)}
        className={`rounded px-2 py-0.5 ring-1 transition-all duration-150 ${
          isActive
            ? `${typeAccent[block.type]} bg-zinc-800/40`
            : 'ring-transparent hover:ring-zinc-700/30'
        }`}
      >
        <textarea
          ref={taRef}
          rows={1}
          value={block.content}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={() => onFocus(block.id)}
          className={getElementClasses(block.type)}
          placeholder={isActive ? getPlaceholder(block.type) : ''}
          spellCheck
        />
      </div>
    </div>
  );
}

function getPlaceholder(type: ElementType): string {
  switch (type) {
    case 'scene-heading': return 'INT. LOCATION - DAY';
    case 'action': return 'Action description...';
    case 'character': return 'CHARACTER NAME';
    case 'parenthetical': return '(beat)';
    case 'dialogue': return 'Dialogue...';
    case 'transition': return 'CUT TO:';
    case 'shot': return 'CLOSE-UP / WIDE SHOT / POV...';
    case 'general': return 'Note or slug...';
  }
}
