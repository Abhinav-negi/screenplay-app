'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Screenplay } from '@/lib/types';
import { getAllScreenplays } from '@/lib/storage';
import ProjectCard from '@/components/ProjectCard';
import NewScreenplayModal from '@/components/NewScreenplayModal';

export default function DashboardPage() {
  const [screenplays, setScreenplays] = useState<Screenplay[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    setScreenplays(
      getAllScreenplays().sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
    );
  }, []);

  useEffect(() => {
    setMounted(true);
    refresh();
  }, [refresh]);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🎬</span>
            <span className="text-zinc-100 font-bold tracking-tight text-lg">Screenplay</span>
            <span className="text-zinc-600 text-xs font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
              beta
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg
              text-sm font-semibold transition-all shadow-lg shadow-amber-900/20"
          >
            + New Screenplay
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {screenplays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <div className="text-6xl opacity-20">📄</div>
            <div className="text-center">
              <h2 className="text-zinc-300 text-xl font-semibold mb-2">No screenplays yet</h2>
              <p className="text-zinc-500 text-sm">
                Create your first screenplay to get started
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg
                font-semibold transition-all"
            >
              + New Screenplay
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-zinc-200 font-semibold text-lg">
                Your Screenplays
                <span className="ml-2 text-zinc-600 text-sm font-normal">
                  ({screenplays.length})
                </span>
              </h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {screenplays.map((s) => (
                <ProjectCard
                  key={s.id}
                  screenplay={s}
                  onDeleted={refresh}
                  onRenamed={refresh}
                />
              ))}
            </div>
          </>
        )}
      </main>

      {showModal && (
        <NewScreenplayModal
          onClose={() => {
            setShowModal(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
