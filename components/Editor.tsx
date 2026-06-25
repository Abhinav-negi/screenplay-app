'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Block, ElementType, Screenplay } from '@/lib/types';
import { ENTER_NEXT_TYPE, estimatePageCount } from '@/lib/formatting';
import { saveScreenplay, generateId } from '@/lib/storage';
import { exportToPDF } from '@/lib/pdfExport';
import Toolbar from './Toolbar';
import ElementBlock from './ElementBlock';

interface EditorProps {
  screenplay: Screenplay;
}

export default function Editor({ screenplay: initial }: EditorProps) {
  const [screenplay, setScreenplay] = useState<Screenplay>(initial);
  const [activeBlockId, setActiveBlockId] = useState<string>(initial.blocks[0]?.id ?? '');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saveLabel, setSaveLabel] = useState('Save');

  // Map of block id → textarea element
  const blockRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());

  const registerRef = useCallback((id: string, el: HTMLTextAreaElement | null) => {
    if (el) blockRefs.current.set(id, el);
    else blockRefs.current.delete(id);
  }, []);

  // Auto-save every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setScreenplay((s) => {
        saveScreenplay(s);
        return s;
      });
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  function focusBlock(id: string, atEnd = false) {
    setTimeout(() => {
      const el = blockRefs.current.get(id);
      if (!el) return;
      el.focus();
      if (atEnd) {
        const len = el.value.length;
        el.setSelectionRange(len, len);
      } else {
        el.setSelectionRange(0, 0);
      }
    }, 0);
  }

  function updateBlock(id: string, content: string) {
    setScreenplay((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, content } : b)),
    }));
  }

  function changeBlockType(id: string, type: ElementType) {
    setScreenplay((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, type } : b)),
    }));
  }

  function handleEnter(id: string, cursorPos: number) {
    setScreenplay((s) => {
      const idx = s.blocks.findIndex((b) => b.id === id);
      if (idx < 0) return s;
      const current = s.blocks[idx];
      const before = current.content.slice(0, cursorPos);
      const after = current.content.slice(cursorPos);

      const newBlock: Block = {
        id: generateId(),
        type: ENTER_NEXT_TYPE[current.type],
        content: after,
      };
      const updated = [...s.blocks];
      updated[idx] = { ...current, content: before };
      updated.splice(idx + 1, 0, newBlock);

      // Focus new block after state update
      setTimeout(() => {
        const el = blockRefs.current.get(newBlock.id);
        if (el) {
          el.focus();
          el.setSelectionRange(0, 0);
        }
      }, 0);

      return { ...s, blocks: updated };
    });
  }

  function handleBackspaceAtStart(id: string) {
    setScreenplay((s) => {
      const idx = s.blocks.findIndex((b) => b.id === id);
      if (idx === 0) return s;

      const current = s.blocks[idx];
      const prev = s.blocks[idx - 1];

      if (current.content === '') {
        // Delete empty block, focus previous at end
        const updated = s.blocks.filter((b) => b.id !== id);
        setTimeout(() => focusBlock(prev.id, true), 0);
        return { ...s, blocks: updated };
      } else {
        // Merge content into previous block
        const mergedContent = prev.content + current.content;
        const prevLen = prev.content.length;
        const updated = s.blocks
          .filter((b) => b.id !== id)
          .map((b) => (b.id === prev.id ? { ...b, content: mergedContent } : b));
        setTimeout(() => {
          const el = blockRefs.current.get(prev.id);
          if (el) {
            el.focus();
            el.setSelectionRange(prevLen, prevLen);
          }
        }, 0);
        return { ...s, blocks: updated };
      }
    });
  }

  function handleArrowUp(id: string) {
    const idx = screenplay.blocks.findIndex((b) => b.id === id);
    if (idx > 0) focusBlock(screenplay.blocks[idx - 1].id, true);
  }

  function handleArrowDown(id: string) {
    const idx = screenplay.blocks.findIndex((b) => b.id === id);
    if (idx < screenplay.blocks.length - 1) focusBlock(screenplay.blocks[idx + 1].id);
  }

  async function handleSave() {
    setSaving(true);
    saveScreenplay(screenplay);
    setSaveLabel('Saved ✓');
    setTimeout(() => setSaveLabel('Save'), 2000);
    setSaving(false);
  }

  async function handleExport() {
    setExporting(true);
    try {
      await exportToPDF(screenplay);
    } finally {
      setExporting(false);
    }
  }

  const activeBlock = screenplay.blocks.find((b) => b.id === activeBlockId);
  const pages = estimatePageCount(screenplay.blocks);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex">
      {/* Left toolbar */}
      <Toolbar
        activeType={activeBlock?.type ?? 'action'}
        onTypeChange={(type) => {
          if (activeBlockId) changeBlockType(activeBlockId, type);
        }}
      />

      {/* Main editor area */}
      <div className="flex-1 ml-52 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 flex items-center justify-between px-8 h-12">
          <div className="flex items-center gap-3">
            <a href="/" className="text-zinc-500 hover:text-zinc-300 transition-colors text-sm">
              ← Dashboard
            </a>
            <span className="text-zinc-700">|</span>
            <h1 className="text-zinc-200 text-sm font-medium truncate max-w-xs">
              {screenplay.title}
            </h1>
            <span className="text-zinc-600 text-xs">{screenplay.format}</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-zinc-600 text-xs font-mono">
              ~{pages} {pages === 1 ? 'page' : 'pages'} / ~{pages} min
            </span>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-medium rounded bg-zinc-800 hover:bg-zinc-700
                text-zinc-300 hover:text-white transition-all border border-zinc-700"
            >
              {saveLabel}
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="px-3 py-1.5 text-xs font-medium rounded bg-amber-600 hover:bg-amber-500
                text-white transition-all disabled:opacity-50"
            >
              {exporting ? 'Exporting…' : 'Export PDF'}
            </button>
          </div>
        </header>

        {/* Screenplay page */}
        <main className="flex-1 overflow-y-auto py-12 px-8">
          <div
            className="mx-auto bg-zinc-900 rounded-sm shadow-2xl border border-zinc-800"
            style={{ width: '816px', minHeight: '1056px', padding: '72px 96px 72px 144px' }}
            onClick={(e) => {
              // Click on empty area → focus last block
              if ((e.target as HTMLElement).tagName !== 'TEXTAREA') {
                const last = screenplay.blocks[screenplay.blocks.length - 1];
                if (last) focusBlock(last.id, true);
              }
            }}
          >
            {screenplay.blocks.map((block) => (
              <ElementBlock
                key={block.id}
                block={block}
                isActive={block.id === activeBlockId}
                onUpdate={updateBlock}
                onTypeChange={changeBlockType}
                onEnter={handleEnter}
                onBackspaceAtStart={handleBackspaceAtStart}
                onFocus={setActiveBlockId}
                onArrowUp={handleArrowUp}
                onArrowDown={handleArrowDown}
                registerRef={registerRef}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
