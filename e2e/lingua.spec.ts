import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });

for (const locale of ["es", "en"]) {
  test(`Lingua ${locale}: start the three-turn call above the fold without signing in`, async ({
    page,
  }) => {
    const es = locale === "es";
    await page.goto(`/${locale}/solutions/lingua`);
    const hero = page.locator("header").filter({ has: page.locator("h1") });
    const call = hero.locator("a, button").first();
    const destination = `/${locale}/guides/entrevista-call-center-ingles#practice`;
    await expect(call).toHaveAccessibleName(
      es ? /llamada.*3 turnos.*sin cuenta/i : /3-turn call.*no account/i,
    );
    await expect(call).toHaveAttribute("href", destination);
    await expect(call).toBeInViewport({ ratio: 1 });
    await call.tap();
    await expect(page).toHaveURL(destination, { timeout: 15000 });
    const practice = page.locator("#practice");
    await expect(
      practice.getByRole("heading", { name: es ? "Un pedido atrasado" : "A late delivery" }),
    ).toBeInViewport();
    await expect(practice).toContainText("1 / 3");
    await expect(practice.getByRole("button").first()).toBeEnabled();
  });

  test(`Lingua ${locale}: full trial still opens the sign-up dialog`, async ({ page }) => {
    await page.goto(`/${locale}/solutions/lingua`);
    const hero = page.locator("header").filter({ has: page.locator("h1") });
    const name = locale === "es" ? "Probar Lingua gratis 15 días" : "Start 15-Day Free Trial";
    await hero.getByRole("button", { name }).tap({ timeout: 5000 });
    await expect(page.getByRole("dialog")).toBeVisible();
  });
}
