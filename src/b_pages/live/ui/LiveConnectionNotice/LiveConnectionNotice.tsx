import type { LiveConnection } from '@features/liveMatch';

const NOTICE_TEXT: Partial<Record<LiveConnection, string>> = {
  reconnecting: '연결이 끊겨 다시 연결하는 중입니다. 화면은 마지막 상태입니다.',
  closed: '실시간 연결이 종료되었습니다. 새로고침해 주세요.',
};

interface LiveConnectionNoticeProps {
  connection: LiveConnection;
}

function LiveConnectionNotice({ connection }: LiveConnectionNoticeProps) {
  const text = NOTICE_TEXT[connection];
  if (!text) return null;

  return (
    <p
      role="status"
      className="mb-3 rounded-md bg-muted px-4 py-2 text-sm text-muted-foreground"
    >
      {text}
    </p>
  );
}

export { LiveConnectionNotice, type LiveConnectionNoticeProps };
