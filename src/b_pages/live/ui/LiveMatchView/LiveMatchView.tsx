import { Shell } from '@shared/ui';

import type { LiveMatch } from '../../model';
import { LiveBoard } from '../LiveBoard';
import {
  LiveConnectionNotice,
  type LiveConnectionNoticeProps,
} from '../LiveConnectionNotice';
import { LiveScoreboard } from '../LiveScoreboard';

const PAGE_HEADING = '라이브 경기';

interface LiveMatchViewProps {
  match: LiveMatch;
  connection: LiveConnectionNoticeProps['connection'];
}

function LiveMatchView({ match, connection }: LiveMatchViewProps) {
  return (
    <main>
      <Shell className="py-10 max-[620px]:py-6">
        <h1 className="sr-only">{PAGE_HEADING}</h1>
        <LiveConnectionNotice connection={connection} />
        <LiveScoreboard match={match} />
        <LiveBoard match={match} />
      </Shell>
    </main>
  );
}

export { LiveMatchView, type LiveMatchViewProps };
