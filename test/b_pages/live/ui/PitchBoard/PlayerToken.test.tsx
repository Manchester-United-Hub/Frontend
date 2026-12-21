import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import type { LineupPlayer } from '@pages/live/model/types';
import { PlayerToken } from '@pages/live/ui/PitchBoard/PlayerToken';

afterEach(cleanup);

const PLAYER: LineupPlayer = {
  id: 7,
  number: 8,
  name: '브루노 페르난데스',
  nameEn: 'Bruno Fernandes',
  position: 'MF',
  grid: '3:3',
  marks: [{ type: 'goal', minute: "23'" }],
};

const POSITION = { id: 7, x: 31.17, y: 50 };

const renderToken = (
  props: Partial<Parameters<typeof PlayerToken>[0]> = {}
) =>
  render(
    <ul>
      <PlayerToken
        player={PLAYER}
        position={POSITION}
        side="united"
        highlight="none"
        {...props}
      />
    </ul>
  );

describe('PlayerToken', () => {
  it('등번호와 이름을 리스트 항목으로 렌더한다', () => {
    renderToken();
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('8');
    expect(item).toHaveTextContent('브루노 페르난데스');
  });

  it('가로 피치용 x/y와 세로 피치용 mx/my 좌표를 CSS 변수로 넘긴다', () => {
    renderToken();
    const { style } = screen.getByRole('listitem');
    expect(style.getPropertyValue('--x')).toBe('31.17%');
    expect(style.getPropertyValue('--y')).toBe('50%');
    expect(style.getPropertyValue('--mx')).toBe('50%');
    expect(style.getPropertyValue('--my')).toBe('31.17%');
  });

  it('세로 피치 좌표는 y를 뒤집어 왼쪽(관전자 기준)에 둔다', () => {
    renderToken({ position: { id: 7, x: 18.33, y: 16.4 } });
    const { style } = screen.getByRole('listitem');
    expect(style.getPropertyValue('--mx')).toBe('83.6%');
    expect(style.getPropertyValue('--my')).toBe('18.33%');
  });

  it('맨유 선수는 빨간 번호 원이다', () => {
    renderToken({ side: 'united' });
    expect(screen.getByText('8')).toHaveClass('bg-united-red');
  });

  it('상대 선수는 foreground 번호 원이다', () => {
    renderToken({ side: 'opponent' });
    expect(screen.getByText('8')).toHaveClass('bg-foreground');
  });

  it('GK는 팀과 관계없이 GK 색이다', () => {
    renderToken({ player: { ...PLAYER, position: 'GK' }, side: 'opponent' });
    const circle = screen.getByText('8');
    expect(circle).toHaveClass('bg-pitch-gk');
    expect(circle).not.toHaveClass('bg-foreground');
  });

  it('마크를 번호 원 안에 렌더한다', () => {
    renderToken();
    expect(screen.getByText("골 23'")).toBeInTheDocument();
  });

  it('dimmed는 흐리게, focused는 위로 올리고 키운다', () => {
    const { rerender } = renderToken({ highlight: 'dimmed' });
    expect(screen.getByRole('listitem')).toHaveClass('opacity-40');

    rerender(
      <ul>
        <PlayerToken
          player={PLAYER}
          position={POSITION}
          side="united"
          highlight="focused"
        />
      </ul>
    );
    expect(screen.getByRole('listitem')).toHaveClass('z-10');
    expect(screen.getByText('8')).toHaveClass('scale-125');
  });

  it('none이면 흐리게도 키우지도 않는다', () => {
    renderToken({ highlight: 'none' });
    expect(screen.getByRole('listitem')).not.toHaveClass('opacity-40');
    expect(screen.getByText('8')).not.toHaveClass('scale-125');
  });
});
