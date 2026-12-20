import {
  PERCENT_DECIMAL_SCALE,
  PITCH_CENTER_PERCENT,
  PITCH_COLUMN_SPREAD,
  PITCH_FRONT_X_PERCENT,
  PITCH_FULL_PERCENT,
  PITCH_GOALKEEPER_X_PERCENT,
} from './configs';
import type { LineupPlayer, PitchPlacement, PitchPosition } from './types';

const GRID_PATTERN = /^(\d+):(\d+)$/;

interface GridPlayer {
  id: number;
  row: number;
  col: number;
}

const parseGrid = (player: LineupPlayer): GridPlayer | null => {
  if (player.grid === null) return null;
  const matched = GRID_PATTERN.exec(player.grid);
  if (!matched) return null;
  return { id: player.id, row: Number(matched[1]), col: Number(matched[2]) };
};

const roundPercent = (value: number) =>
  Math.round(value * PERCENT_DECIMAL_SCALE) / PERCENT_DECIMAL_SCALE;

/**
 * 왼쪽 팀 기준으로 계산하고 오른쪽 팀은 180° 돌린다.
 * col 1이 팀이 앞을 볼 때 왼쪽이라는 가정이 실제 API와 다르면 y 계산만 뒤집는다.
 */
const toPitchPositions = (
  players: LineupPlayer[],
  placement: PitchPlacement
): PitchPosition[] => {
  const gridPlayers = players
    .map(parseGrid)
    .filter((player): player is GridPlayer => player !== null);
  const rows = [...new Set(gridPlayers.map((player) => player.row))].sort(
    (a, b) => a - b
  );
  const lastRowIndex = rows.length - 1;

  return gridPlayers.map(({ id, row, col }) => {
    const rowIndex = rows.indexOf(row);
    const playersInRow = gridPlayers.filter(
      (player) => player.row === row
    ).length;

    const x =
      lastRowIndex === 0
        ? PITCH_GOALKEEPER_X_PERCENT
        : PITCH_GOALKEEPER_X_PERCENT +
          (rowIndex * (PITCH_FRONT_X_PERCENT - PITCH_GOALKEEPER_X_PERCENT)) /
            lastRowIndex;
    const evenY = (col * PITCH_FULL_PERCENT) / (playersInRow + 1);
    const y =
      PITCH_CENTER_PERCENT +
      (evenY - PITCH_CENTER_PERCENT) * PITCH_COLUMN_SPREAD;

    return placement === 'left'
      ? { id, x: roundPercent(x), y: roundPercent(y) }
      : {
          id,
          x: roundPercent(PITCH_FULL_PERCENT - x),
          y: roundPercent(PITCH_FULL_PERCENT - y),
        };
  });
};

export { toPitchPositions };
