import type { CommentaryEntry } from '../../model';
import { COMMENTARY_KIND_META } from './configs';

const EMPTY_MESSAGE = '중계 항목을 누르면 관련 선수가 피치에 표시됩니다.';
const CLEAR_LABEL = '선택 해제';

interface FocusCaptionProps {
  entry: CommentaryEntry | null;
  onClear: () => void;
}

function FocusCaption({ entry, onClear }: FocusCaptionProps) {
  const Icon = entry ? COMMENTARY_KIND_META[entry.kind].Icon : null;

  return (
    <div
      aria-live="polite"
      className="flex min-h-11 items-center gap-2.5 rounded-[10px] bg-foreground px-4 py-2.5 text-sm text-background"
    >
      {entry && Icon ? (
        <>
          <span className="font-bold tabular-nums">{entry.minute}</span>
          <Icon className="h-4 w-4 flex-none" />
          <span className="min-w-0 flex-1">{entry.text}</span>
          <button
            type="button"
            onClick={onClear}
            className="flex-none text-[13px] underline focus-visible:ring-2 focus-visible:ring-background focus-visible:outline-none"
          >
            {CLEAR_LABEL}
          </button>
        </>
      ) : (
        <span className="text-background/80">{EMPTY_MESSAGE}</span>
      )}
    </div>
  );
}

export { FocusCaption, type FocusCaptionProps };
