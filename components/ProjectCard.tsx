'use client';

import React, { useState } from 'react';
import { Screenplay } from '@/lib/types';
import { deleteScreenplay, renameScreenplay } from '@/lib/storage';
import { estimatePageCount } from '@/lib/formatting';

interface ProjectCardProps {
  screenplay: Screenplay;
  onDeleted: () => void;
  onRenamed: () => void;
}

const FORMAT_LABELS: Record<string, string> = {
  feature: 'Feature Film',
  'tv-episode': 'TV Episode',
  short: 'Short Film',
};

export default function ProjectCard({ screenplay, onDeleted, onRenamed }: ProjectCardProps) {
  const [renaming, setRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState(screenplay.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const pages = estimatePageCount(screenplay.blocks);
  const updated = new Date(screenplay.updatedAt).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  function handleRename() {
    if (newTitle.trim()) {
      renameScreenplay(screenplay.id, newTitle.trim());
      onRenamed();
    }
    setRenaming(false);
  }

  function handleDelete() {
    deleteScreenplay(screenplay.id);
    onDeleted();
  }

  return (
    <div className="group relative bg-zinc-900 border border-zinc-800 rounded-lg p-5
      hover:border-zinc-600 transition-all duration-200 flex flex-col gap-3">

      {/* Format badge */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded">
          {FORMAT_LABELS[screenplay.format] ?? screenplay.format}
        </span>
        <span className="text-zinc-600 text-xs">{updated}</span>
      </div>

      {/* Title */}
      {renaming ? (
        <div className="flex gap-2">
          <input
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
              if (e.key === 'Escape') { setRenaming(false); setNewTitle(screenplay.title); }
            }}
            onBlur={handleRename}
            className="flex-1 bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-white text-sm outline-none"
          />
        </div>
      ) : (
        <h2 className="text-white font-semibold text-lg leading-tight line-clamp-2">
          {screenplay.title}
        </h2>
      )}

      {/* Meta */}
      <div className="flex items-center gap-3 text-xs text-zinc-500">
        {screenplay.author && <span>by {screenplay.author}</span>}
        <span>~{pages} {pages === 1 ? 'page' : 'pages'}</span>
        <span>{screenplay.blocks.length} blocks</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <a
          href={`/editor/${screenplay.id}`}
          className="flex-1 text-center py-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300
            hover:text-white text-sm font-medium transition-all border border-zinc-700"
        >
          Open
        </a>
        <button
          onClick={() => setRenaming(true)}
          className="py-2 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white
            text-sm transition-all border border-zinc-700"
          title="Rename"
        >
          ✎
        </button>
        {confirmDelete ? (
          <button
            onClick={handleDelete}
            className="py-2 px-3 rounded bg-red-900 hover:bg-red-800 text-red-300 text-sm
              transition-all border border-red-700"
          >
            Confirm
          </button>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            onBlur={() => setTimeout(() => setConfirmDelete(false), 200)}
            className="py-2 px-3 rounded bg-zinc-800 hover:bg-red-900/60 text-zinc-500 hover:text-red-400
              text-sm transition-all border border-zinc-700"
            title="Delete"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
