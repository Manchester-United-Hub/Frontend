import { Shell, Skeleton } from '@shared/ui';

const LOADING_LABEL = '라이브 경기를 불러오는 중';

function LiveLoadingView() {
  return (
    <main aria-busy="true" aria-label={LOADING_LABEL}>
      <Shell className="flex flex-col gap-3 py-10 max-[620px]:py-6">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="aspect-[2/1] w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </Shell>
    </main>
  );
}

export { LiveLoadingView };
