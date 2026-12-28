import type {
  LiveStreamPlayerDTO,
  LiveStreamTeamLineupDTO,
} from '@entities/matches/model';

import { toMinuteLabel } from './toMinuteLabel';
import type { LineupPlayer, PlayerMark, TeamLineup } from './types';

const OWN_GOAL = 'OWN_GOAL';
const YELLOW_CARD = 'YELLOW';
const SUBSTITUTION_IN = 'IN';
const SUBSTITUTION_OUT = 'OUT';

const toGoalMarks = (player: LiveStreamPlayerDTO): PlayerMark[] =>
  player.goals
    .filter((goal) => goal.type !== OWN_GOAL)
    .map((goal) => ({
      type: 'goal',
      minute: toMinuteLabel(goal.elapsedMinute, goal.extraMinute),
    }));

const toCardMarks = (player: LiveStreamPlayerDTO): PlayerMark[] =>
  player.cards.map((card) => ({
    type: card.type === YELLOW_CARD ? 'yellowCard' : 'redCard',
    minute: toMinuteLabel(card.elapsedMinute, card.extraMinute),
  }));

const toSubstitutionMarks = (player: LiveStreamPlayerDTO): PlayerMark[] =>
  player.substitutions.flatMap((substitution): PlayerMark[] => {
    const minute = toMinuteLabel(
      substitution.elapsedMinute,
      substitution.extraMinute
    );
    if (substitution.direction === SUBSTITUTION_IN) {
      return [{ type: 'subIn', minute }];
    }
    if (substitution.direction === SUBSTITUTION_OUT) {
      return [{ type: 'subOut', minute }];
    }
    return [];
  });

const toLineupPlayer = (player: LiveStreamPlayerDTO): LineupPlayer => ({
  id: player.playerId,
  number: player.number ?? 0,
  name: player.name,
  nameEn: player.name,
  position: player.position ?? '',
  grid: player.grid ?? null,
  marks: [
    ...toGoalMarks(player),
    ...toCardMarks(player),
    ...toSubstitutionMarks(player),
  ],
});

const findIncomingCounterpartId = (
  player: LiveStreamPlayerDTO
): number | null =>
  player.substitutions.find(
    (substitution) => substitution.direction === SUBSTITUTION_IN
  )?.counterpartPlayerId ?? null;

const resolveGrids = (
  starters: LiveStreamPlayerDTO[],
  substitutes: LiveStreamPlayerDTO[]
): Map<number, string> => {
  const grids = new Map<number, string>();
  starters.forEach((player) => {
    if (player.grid) grids.set(player.playerId, player.grid);
  });

  let hasProgress = true;
  while (hasProgress) {
    hasProgress = false;
    substitutes.forEach((player) => {
      if (grids.has(player.playerId)) return;
      const counterpartId = findIncomingCounterpartId(player);
      const inheritedGrid =
        counterpartId === null ? undefined : grids.get(counterpartId);
      if (!inheritedGrid) return;
      grids.set(player.playerId, inheritedGrid);
      hasProgress = true;
    });
  }
  return grids;
};

const toTeamLineup = (team: LiveStreamTeamLineupDTO): TeamLineup => {
  const grids = resolveGrids(team.startPlayers, team.substitutes);
  const starters = team.startPlayers.map(toLineupPlayer);
  const substitutes = team.substitutes.map(toLineupPlayer);
  const onPitch = [...starters, ...substitutes]
    .filter(
      (player) =>
        grids.has(player.id) &&
        !player.marks.some((mark) => mark.type === 'subOut') &&
        (starters.includes(player) ||
          player.marks.some((mark) => mark.type === 'subIn'))
    )
    .map((player) => ({ ...player, grid: grids.get(player.id) ?? null }));

  return { formation: team.formation ?? '', onPitch, starters, substitutes };
};

const EMPTY_TEAM_LINEUP: TeamLineup = {
  formation: '',
  onPitch: [],
  starters: [],
  substitutes: [],
};

export { toTeamLineup, EMPTY_TEAM_LINEUP };
