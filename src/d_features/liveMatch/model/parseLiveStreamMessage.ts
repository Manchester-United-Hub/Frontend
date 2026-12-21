import type z from 'zod';

const parseLiveStreamMessage = <T>(
  schema: z.ZodType<T>,
  rawData: unknown
): T | null => {
  if (typeof rawData !== 'string') return null;
  try {
    const parsed = schema.safeParse(JSON.parse(rawData));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};

export { parseLiveStreamMessage };
