import { expect, test } from '@playwright/test';

// 주요 페이지가 5xx 없이 렌더링되고 런타임 예외가 없는지만 확인하는 스모크 테스트.
// 백엔드(BFF 업스트림) 응답에는 의존하지 않는다.
const ROUTES = ['/', '/players', '/club', '/news', '/highlights', '/live', '/season'];

for (const path of ROUTES) {
  test(`${path} 페이지가 렌더링된다`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const response = await page.goto(path);

    expect(response?.status(), `${path} 응답 코드`).toBeLessThan(500);
    await expect(page.locator('body')).not.toBeEmpty();
    expect(pageErrors, `${path} 런타임 예외`).toEqual([]);
  });
}

test('존재하지 않는 경로는 404를 반환한다', async ({ page }) => {
  const response = await page.goto('/this-route-does-not-exist');
  expect(response?.status()).toBe(404);
});
