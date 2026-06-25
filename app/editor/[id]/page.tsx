'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Screenplay } from '@/lib/types';
import { getScreenplay } from '@/lib/storage';
import Editor from '@/components/Editor';

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [screenplay, setScreenplay] = useState<Screenplay | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const s = getScreenplay(id);
    if (s) {
      setScreenplay(s);
    } else {
      setNotFound(true);
    }
  }, [id]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center flex-col gap-4">
        <p className="text-zinc-400 text-lg">Screenplay not found</p>
        <button
          onClick={() => router.push('/')}
          className="text-amber-400 hover:text-amber-300 text-sm underline"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!screenplay) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-zinc-700 border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  return <Editor screenplay={screenplay} />;
}
