'use client';

import { Button, Shell } from '@shared/ui';

const HEADLINE = '실시간 중계에 연결하지 못했습니다.';
const GUIDE = '잠시 후 다시 시도해 주세요.';
const RETRY_LABEL = '새로고침';

function LiveErrorView() {
  const handleRetry = () => window.location.reload();

  return (
    <main>
      <Shell className="grid place-items-center py-[120px] text-center max-[860px]:py-20">
        <div className="flex max-w-[560px] flex-col items-center gap-3">
          <h1 className="text-[28px] font-extrabold leading-[1.2]">{HEADLINE}</h1>
          <p className="text-base text-muted-foreground">{GUIDE}</p>
          <Button type="button" onClick={handleRetry}>
            {RETRY_LABEL}
          </Button>
        </div>
      </Shell>
    </main>
  );
}

export { LiveErrorView };
