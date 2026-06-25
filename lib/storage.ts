import { Screenplay, Block, ScreenplayFormat } from './types';

const STORAGE_KEY = 'screenplay_projects';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function getAllScreenplays(): Screenplay[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getScreenplay(id: string): Screenplay | null {
  return getAllScreenplays().find((s) => s.id === id) ?? null;
}

export function saveScreenplay(screenplay: Screenplay): void {
  const all = getAllScreenplays();
  const idx = all.findIndex((s) => s.id === screenplay.id);
  const updated = { ...screenplay, updatedAt: new Date().toISOString() };
  if (idx >= 0) {
    all[idx] = updated;
  } else {
    all.push(updated);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function deleteScreenplay(id: string): void {
  const all = getAllScreenplays().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function renameScreenplay(id: string, title: string): void {
  const all = getAllScreenplays().map((s) =>
    s.id === id ? { ...s, title, updatedAt: new Date().toISOString() } : s
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function createScreenplay(
  title: string,
  author: string,
  format: ScreenplayFormat
): Screenplay {
  const firstBlock: Block = {
    id: generateId(),
    type: 'scene-heading',
    content: '',
  };
  const screenplay: Screenplay = {
    id: generateId(),
    title,
    author,
    format,
    blocks: [firstBlock],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveScreenplay(screenplay);
  return screenplay;
}

export { generateId };
