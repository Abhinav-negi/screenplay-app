'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ScreenplayFormat } from '@/lib/types';
import { createScreenplay } from '@/lib/storage';
import { useRouter } from 'next/navigation';

interface NewScreenplayModalProps {
  onClose: () => void;
}

const FORMATS: { value: ScreenplayFormat; label: string; desc: string }[] = [
  { value: 'feature', label: 'Feature Film', desc: 'Full-length screenplay (90–120 pages)' },
  { value: 'tv-episode', label: 'TV Episode', desc: 'Single episode (22–60 pages)' },
  { value: 'short', label: 'Short Film', desc: 'Short format (under 40 pages)' },
];

export default function NewScreenplayModal({ onClose }: NewScreenplayModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [format, setFormat] = useState<ScreenplayFormat>('feature');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleCreate() {
    const t = title.trim() || 'Untitled Screenplay';
    const screenplay = createScreenplay(t, author.trim(), format);
    router.push(`/editor/${screenplay.id}`);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') onClose();
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl w-full max-w-md p-6 space-y-5">
        <div>
          <h2 className="text-white text-xl font-bold mb-1">New Screenplay</h2>
          <p className="text-zinc-500 text-sm">Set up your project details</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-wide block mb-1">Title</label>
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Untitled Screenplay"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white
                placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors text-sm"
            />
          </div>

          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-wide block mb-1">
              Author <span className="text-zinc-600 normal-case">(optional)</span>
            </label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Your name"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-white
                placeholder-zinc-600 outline-none focus:border-amber-500 transition-colors text-sm"
            />
          </div>

          <div>
            <label className="text-zinc-400 text-xs uppercase tracking-wide block mb-2">Format</label>
            <div className="space-y-2">
              {FORMATS.map(({ value, label, desc }) => (
                <label
                  key={value}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all
                    ${format === value
                      ? 'border-amber-500 bg-amber-950/30 text-white'
                      : 'border-zinc-700 hover:border-zinc-600 text-zinc-400'
                    }`}
                >
                  <input
                    type="radio"
                    name="format"
                    value={value}
                    checked={format === value}
                    onChange={() => setFormat(value)}
                    className="mt-0.5 accent-amber-500"
                  />
                  <div>
                    <div className="text-sm font-medium">{label}</div>
                    <div className="text-xs text-zinc-500">{desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white
              hover:border-zinc-600 text-sm font-medium transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="flex-1 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white
              text-sm font-bold transition-all"
          >
            Create Screenplay
          </button>
        </div>
      </div>
    </div>
  );
}
