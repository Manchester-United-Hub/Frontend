const NOTICE_TEXT = '라인업이 아직 발표되지 않았습니다.';

function LineupNotice() {
  return (
    <section
      aria-label="라인업"
      className="grid place-items-center rounded-[10px] border border-border bg-card px-4 py-12 text-sm text-muted-foreground"
    >
      <p>{NOTICE_TEXT}</p>
    </section>
  );
}

export { LineupNotice };
