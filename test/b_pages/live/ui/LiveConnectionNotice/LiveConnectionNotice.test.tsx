import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { LiveConnectionNotice } from '@pages/live/ui/LiveConnectionNotice/LiveConnectionNotice';

afterEach(cleanup);

describe('LiveConnectionNotice', () => {
  it('재연결 중이면 안내를 status로 알린다', () => {
    render(<LiveConnectionNotice connection="reconnecting" />);
    expect(screen.getByRole('status')).toHaveTextContent('다시 연결하는 중');
  });

  it('연결이 종료되면 새로고침을 안내한다', () => {
    render(<LiveConnectionNotice connection="closed" />);
    expect(screen.getByRole('status')).toHaveTextContent('새로고침');
  });

  it.each(['connecting', 'open'] as const)(
    '%s 상태에서는 아무것도 렌더하지 않는다',
    (connection) => {
      const { container } = render(
        <LiveConnectionNotice connection={connection} />
      );
      expect(container).toBeEmptyDOMElement();
    }
  );
});
