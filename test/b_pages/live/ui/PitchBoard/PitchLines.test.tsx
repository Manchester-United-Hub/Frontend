import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { PitchLines } from '@pages/live/ui/PitchBoard/PitchLines';

afterEach(cleanup);

describe('PitchLines', () => {
  it('세로·가로 피치 라인 두 벌을 모두 장식으로 렌더한다', () => {
    const { container } = render(<PitchLines />);
    const svgs = container.querySelectorAll('svg');

    expect(svgs).toHaveLength(2);
    svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  });

  it('모바일에서는 세로 라인만, md부터는 가로 라인만 보인다', () => {
    const { container } = render(<PitchLines />);
    const [vertical, horizontal] = container.querySelectorAll('svg');

    expect(vertical).toHaveAttribute('viewBox', '0 0 68 112');
    expect(vertical).toHaveClass('md:hidden');
    expect(horizontal).toHaveAttribute('viewBox', '0 0 120 60');
    expect(horizontal).toHaveClass('hidden', 'md:block');
  });
});
