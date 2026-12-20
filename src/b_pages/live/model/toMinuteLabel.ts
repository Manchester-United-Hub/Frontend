const toMinuteLabel = (
  elapsed: number,
  extra?: number | null
): string => (extra ? `${elapsed}+${extra}'` : `${elapsed}'`);

export { toMinuteLabel };
