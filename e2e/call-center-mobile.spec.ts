import { expect, test } from "@playwright/test";

test.use({ isMobile: true, hasTouch: true });

for (const locale of ["es", "en"]) {
  const es = locale === "es";
  for (const [width, height] of [
    [360, 640],
    [390, 844],
  ]) {
    test(`${locale} ${width}: practice stays usable before choosing cookies`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}/guides/entrevista-call-center-ingles#practice`);
      const call = page.locator("#practice");
      const cookies = page.getByRole("region", { name: /cookie/i });
      await expect(call.getByRole("heading")).toBeInViewport();
      await page.keyboard.press("Shift");
      await expect(cookies).toBeVisible();
      await expect(cookies.getByRole("link")).toHaveAttribute("href", `/${locale}/legal/cookies`);
      const accept = cookies.getByText(es ? "Aceptar Todas" : "Accept All");
      const essential = cookies.getByText(es ? "Solo Esenciales" : "Essential Only");
      await expect(accept).toBeVisible();
      await expect(essential).toBeVisible();
      await expect
        .poll(async () =>
          cookies.evaluate((banner) => {
            const practice = document.getElementById("practice")!.getBoundingClientRect();
            const rect = banner.getBoundingClientRect();
            return rect.bottom <= practice.top || rect.top >= practice.bottom;
          }),
        )
        .toBe(true);

      for (let turn = 1; turn <= 3; turn++) {
        await expect(call).toContainText(`${turn} / 3`);
        await call.getByRole("button").first().tap();
        if (turn < 3) await call.getByText(es ? "Siguiente turno" : "Next turn").tap();
      }
      const score = call.getByRole("heading", { name: /1 \/ 3/ });
      await expect(score).toBeInViewport({ ratio: 1 });
      await expect(call.getByRole("link").first()).toBeInViewport({ ratio: 1 });
      await expect(call.locator("[aria-live]")).toBeInViewport({ ratio: 1 });
      await expect
        .poll(async () =>
          call
            .locator("[aria-live]")
            .evaluate(
              (el) =>
                el.getBoundingClientRect().top >=
                document.querySelector("header")!.getBoundingClientRect().bottom,
            ),
        )
        .toBe(true);
      await call.getByText(es ? "Repetir llamada" : "Try again").tap();
      await expect(call.getByRole("button").first()).toBeEnabled();
      const consent = () => page.evaluate(() => localStorage.getItem("celaest_cookie_consent"));
      expect(await consent()).toBeNull();
      await (width === 360 ? essential : accept).tap();
      await expect(cookies).toHaveCount(0);
      expect(await consent()).toBe(width === 360 ? "essential" : "accepted");
    });
  }
}
