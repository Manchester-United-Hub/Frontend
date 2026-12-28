import {
  MATCH_REGULAR_MINUTES,
  PERCENT_DECIMAL_SCALE,
  PITCH_FULL_PERCENT,
} from './configs';

const MINUTE_PATTERN = /^(\d+)/;

/**
 * "67'" → 74.44. 추가 시간("45+2'")은 기준 분에 모으고, 90분 이후는 막대 끝에 붙인다.
 * 읽을 수 없는 값은 0이다.
 */
const toTimelinePercent = (minute: string): number => {
  const matched = MINUTE_PATTERN.exec(minute);
  if (!matched) return 0;

  const percent =
    (Number(matched[1]) / MATCH_REGULAR_MINUTES) * PITCH_FULL_PERCENT;
  return (
    Math.round(Math.min(percent, PITCH_FULL_PERCENT) * PERCENT_DECIMAL_SCALE) /
    PERCENT_DECIMAL_SCALE
  );
};

export { toTimelinePercent };
