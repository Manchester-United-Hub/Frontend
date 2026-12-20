import type { LiveMatch, MatchSide, PitchTeam } from './types';

/** 홈 팀이 항상 왼쪽이다. 맨유가 원정이면 오른쪽에 온다. */
const selectPitchTeams = ({
  home,
  away,
  lineups,
}: Pick<LiveMatch, 'home' | 'away' | 'lineups'>): [PitchTeam, PitchTeam] => {
  const homeSide: MatchSide = home.isUnited ? 'united' : 'opponent';
  const awaySide: MatchSide = home.isUnited ? 'opponent' : 'united';

  return [
    { side: homeSide, team: home, lineup: lineups[homeSide] },
    { side: awaySide, team: away, lineup: lineups[awaySide] },
  ];
};

export { selectPitchTeams };
