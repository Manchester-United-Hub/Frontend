import z from 'zod';

import {
  LiveStreamEventDTOSchema,
  LiveStreamEventsDTOSchema,
  LiveStreamInfoDTOSchema,
  LiveStreamLineupDTOSchema,
  LiveStreamPlayerDTOSchema,
  LiveStreamTeamLineupDTOSchema,
} from './schemas';

export type LiveStreamInfoDTO = z.infer<typeof LiveStreamInfoDTOSchema>;
export type LiveStreamEventDTO = z.infer<typeof LiveStreamEventDTOSchema>;
export type LiveStreamEventsDTO = z.infer<typeof LiveStreamEventsDTOSchema>;
export type LiveStreamPlayerDTO = z.infer<typeof LiveStreamPlayerDTOSchema>;
export type LiveStreamTeamLineupDTO = z.infer<
  typeof LiveStreamTeamLineupDTOSchema
>;
export type LiveStreamLineupDTO = z.infer<typeof LiveStreamLineupDTOSchema>;
