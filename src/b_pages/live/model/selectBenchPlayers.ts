import type { LineupPlayer, TeamLineup } from './types';

const hasSubOutMark = (player: LineupPlayer) =>
  player.marks.some((mark) => mark.type === 'subOut');

/** 후보 전체와 교체로 나간 선발 선수. 나간 선수도 중계 선택 때 강조할 수 있어야 한다. */
const selectBenchPlayers = ({
  substitutes,
  starters,
}: Pick<TeamLineup, 'substitutes' | 'starters'>): LineupPlayer[] => [
  ...substitutes,
  ...starters.filter(hasSubOutMark),
];

export { selectBenchPlayers };
