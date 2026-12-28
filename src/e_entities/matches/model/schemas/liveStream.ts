import z from 'zod';

const LiveStreamTeamDTOSchema = z.object({
  teamId: z.number(),
  name: z.string(),
  logo: z.string().nullish(),
  winner: z.boolean().nullish(),
});

const LiveStreamInfoDTOSchema = z.object({
  matchId: z.number(),
  date: z.string(),
  status: z.string(),
  round: z
    .object({ name: z.string().nullish(), number: z.number().nullish() })
    .nullish(),
  venue: z
    .object({ name: z.string().nullish(), city: z.string().nullish() })
    .nullish(),
  homeTeam: LiveStreamTeamDTOSchema,
  awayTeam: LiveStreamTeamDTOSchema,
  score: z
    .object({ home: z.number().nullish(), away: z.number().nullish() })
    .nullish(),
  elapsed: z.number().nullish(),
  extra: z.number().nullish(),
});

const LiveStreamEventDTOSchema = z.object({
  elapsedMinute: z.number(),
  extraMinute: z.number().nullish(),
  teamId: z.number().nullish(),
  teamName: z.string().nullish(),
  playerId: z.number().nullish(),
  playerName: z.string().nullish(),
  assistPlayerId: z.number().nullish(),
  assistPlayerName: z.string().nullish(),
  type: z.string(),
  detail: z.string().nullish(),
  comments: z.string().nullish(),
});

const LiveStreamEventsDTOSchema = z.object({
  matchId: z.number(),
  events: z.array(LiveStreamEventDTOSchema),
});

const MinuteRecordSchema = z.object({
  elapsedMinute: z.number(),
  extraMinute: z.number().nullish(),
});

const LiveStreamGoalDTOSchema = MinuteRecordSchema.extend({
  type: z.string(),
});

const LiveStreamCardDTOSchema = MinuteRecordSchema.extend({
  type: z.string(),
});

const LiveStreamSubstitutionDTOSchema = MinuteRecordSchema.extend({
  direction: z.string(),
  counterpartPlayerId: z.number().nullish(),
  counterpartPlayerName: z.string().nullish(),
});

const orEmptyArray = <T extends z.ZodType>(schema: T) =>
  z
    .array(schema)
    .nullish()
    .transform((items) => items ?? []);

const LiveStreamPlayerDTOSchema = z.object({
  playerId: z.number(),
  name: z.string(),
  number: z.number().nullish(),
  position: z.string().nullish(),
  grid: z.string().nullish(),
  photo: z.string().nullish(),
  goals: orEmptyArray(LiveStreamGoalDTOSchema),
  cards: orEmptyArray(LiveStreamCardDTOSchema),
  substitutions: orEmptyArray(LiveStreamSubstitutionDTOSchema),
});

const LiveStreamTeamLineupDTOSchema = z.object({
  teamId: z.number(),
  name: z.string(),
  formation: z.string().nullish(),
  startPlayers: orEmptyArray(LiveStreamPlayerDTOSchema),
  substitutes: orEmptyArray(LiveStreamPlayerDTOSchema),
});

const LiveStreamLineupDTOSchema = z.object({
  matchId: z.number(),
  lineupStatus: z.string(),
  home: LiveStreamTeamLineupDTOSchema.nullish(),
  away: LiveStreamTeamLineupDTOSchema.nullish(),
});

export {
  LiveStreamInfoDTOSchema,
  LiveStreamEventDTOSchema,
  LiveStreamEventsDTOSchema,
  LiveStreamPlayerDTOSchema,
  LiveStreamTeamLineupDTOSchema,
  LiveStreamLineupDTOSchema,
};
