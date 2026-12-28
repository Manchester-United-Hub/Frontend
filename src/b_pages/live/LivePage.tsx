import { Shell } from '@shared/ui';

import { selectPitchTeams, type LiveMatch } from './model';
import { BenchPanel, ClosedView, LiveScoreboard, PitchBoard } from './ui';

const PAGE_HEADING = '라이브 경기';

interface LivePageProps {
  match: LiveMatch;
}

function LivePage({ match }: LivePageProps) {
  if (match.status === 'closed') {
    return <ClosedView />;
  }

  const [leftTeam, rightTeam] = selectPitchTeams(match);

  return (
    <main>
      <Shell className="py-10 max-[620px]:py-6">
        <h1 className="sr-only">{PAGE_HEADING}</h1>
        <LiveScoreboard match={match} />
        <div className="mt-3 flex flex-col gap-2">
          <PitchBoard left={leftTeam} right={rightTeam} />
          <div className="grid grid-cols-2 gap-2">
            <BenchPanel teamEntry={leftTeam} align="start" />
            <BenchPanel teamEntry={rightTeam} align="end" />
          </div>
        </div>
      </Shell>
    </main>
  );
}

export { LivePage, type LivePageProps };
