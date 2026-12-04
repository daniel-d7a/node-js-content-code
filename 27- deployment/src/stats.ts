export interface NoteStats {
  wordCount: number;
  readingMinutes: number;
}

export function computeNoteStats(body: string): NoteStats {
  const words = body.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingMinutes = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / 200));

  return { wordCount, readingMinutes };
}
