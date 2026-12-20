type MatchSide = 'united' | 'opponent';
type LiveStatus = 'live' | 'upcoming' | 'finished';

interface LiveTeam {
  name: string;
  code: string;
  score: number;
  isUnited: boolean;
}

type PlayerMarkType = 'goal' | 'yellowCard' | 'redCard' | 'subIn' | 'subOut';

interface PlayerMark {
  type: PlayerMarkType;
  minute: string;
}

interface LineupPlayer {
  id: number;
  number: number;
  name: string;
  nameEn: string;
  position: string;
  grid: string | null;
  marks: PlayerMark[];
}

interface TeamLineup {
  formation: string;
  onPitch: LineupPlayer[];
  starters: LineupPlayer[];
  substitutes: LineupPlayer[];
}

type PitchPlacement = 'left' | 'right';
type HighlightState = 'none' | 'focused' | 'dimmed';

interface PitchPosition {
  id: number;
  x: number;
  y: number;
}

interface PitchTeam {
  side: MatchSide;
  team: LiveTeam;
  lineup: TeamLineup;
}

type CommentaryKind =
  | 'goal'
  | 'penalty'
  | 'yellowCard'
  | 'redCard'
  | 'sub'
  | 'chance'
  | 'period'
  | 'var';

type CommentaryFilter = 'all' | MatchSide;

interface CommentaryEntry {
  id: string;
  minute: string;
  side: MatchSide | 'neutral';
  kind: CommentaryKind;
  text: string;
  playerIds: number[];
}

interface TimelineMarker {
  id: string;
  percent: number;
}

interface LiveMatch {
  status: LiveStatus;
  competition: string;
  venue: string;
  period: string;
  clock: string;
  home: LiveTeam;
  away: LiveTeam;
  hasLineups: boolean;
  lineups: Record<MatchSide, TeamLineup>;
  commentary: CommentaryEntry[];
}

export type {
  MatchSide,
  LiveStatus,
  LiveTeam,
  PlayerMarkType,
  PlayerMark,
  LineupPlayer,
  TeamLineup,
  PitchPlacement,
  HighlightState,
  PitchPosition,
  PitchTeam,
  CommentaryKind,
  CommentaryFilter,
  CommentaryEntry,
  TimelineMarker,
  LiveMatch,
};
