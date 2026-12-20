import type { CommentaryEntry, CommentaryFilter } from './types';

/** 중립 항목(경기 시작, 전반 종료 등)은 어느 팀 필터에서도 남긴다. */
const selectCommentary = (
  entries: CommentaryEntry[],
  filter: CommentaryFilter
): CommentaryEntry[] =>
  filter === 'all'
    ? entries
    : entries.filter(
        (entry) => entry.side === filter || entry.side === 'neutral'
      );

export { selectCommentary };
