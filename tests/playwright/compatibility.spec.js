/**
 * compatibility.spec.js — Playwright viewport / responsive-design tests for WASAphoto.
 *
 * SCOPE: Verifica ca pagina de login se randeaza corect la rezolutii diferite.
 * Acopera 4 dimensiuni standard: desktop FHD, desktop HD, tableta, telefon mobil.
 *
 * TEHNICA DE TESTARE:
 *   - Testele de viewport parameterizate: un singur bloc de cod genereaza N teste
 *     (cate unul per intrare in array-ul `viewports`). Evita duplicarea codului.
 *   - Testele TC-PW-16 si TC-PW-17 verifica in plus ca elementele sunt interactive
 *     (nu doar vizibile) la rezolutiile extreme.
 *
 * DE CE CONTEAZA:
 *   Aplicatiile web responsive trebuie sa functioneze pe orice dispozitiv.
 *   Un element poate fi "vizibil" dar overlappat sau neclicabil la rezolutii mici.
 *
 * CAZURI DE TEST:
 *   TC-PW-VP-Desktop-FHD: randat la 1920×1080
 *   TC-PW-VP-Desktop-HD:  randat la 1280×720
 *   TC-PW-VP-Tableta:     randat la 768×1024
 *   TC-PW-VP-Mobil-iPhone: randat la 375×667
 *   TC-PW-16: inputul ramane functional la rezolutie mobila (375×667)
 *   TC-PW-17: inputul ramane functional la rezolutie tableta (768×1024)
 */
import { test, expect } from '@playwright/test';

const INPUT_SELECTOR = 'input[placeholder="Your name"]';
const BTN_SELECTOR   = 'button.btn-dark';

/**
 * Configuratii de viewport de testat.
 * Fiecare obiect genereaza un test case separat in bucla de mai jos.
 * Label-ul apare in numele testului si in raportul HTML.
 */
const viewports = [
  { label: 'Desktop-FHD',  width: 1920, height: 1080 }, // monitor full HD
  { label: 'Desktop-HD',   width: 1280, height: 720  }, // monitor HD standard
  { label: 'Tableta',      width: 768,  height: 1024 }, // iPad portret
  { label: 'Mobil-iPhone', width: 375,  height: 667  }, // iPhone 6/7/8
];

test.describe('Compatibilitate viewporturi - WASAphoto', () => {

  /**
   * Bucla genereaza cate un test pentru fiecare viewport din array.
   * Fiecare test: seteaza dimensiunea ferestrei, navigheaza la pagina de login,
   * si verifica ca inputul, butonul si titlul sunt vizibile.
   */
  for (const vp of viewports) {
    test(`TC-PW-VP-${vp.label}: pagina de login se randeaza la ${vp.width}x${vp.height}`, async ({ page }) => {
      // Setam viewport-ul INAINTE de navigare pentru a simula corect dispozitivul
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await page.waitForSelector(INPUT_SELECTOR);

      // Cele trei elemente esentiale ale paginii de login trebuie sa fie vizibile
      await expect(page.locator(INPUT_SELECTOR)).toBeVisible();
      await expect(page.locator(BTN_SELECTOR)).toBeVisible();
      await expect(page.locator('h2.login-title')).toBeVisible();
    });
  }

  /**
   * TC-PW-16 — Functionalitate la rezolutie mobila.
   * Nu doar vizibilitate (ca in TC-PW-VP-*) ci si interactivitate:
   * utilizatorul poate tasta in camp si butonul se activeaza.
   * Rezolutie: 375×667 — iPhone 6/7/8 in portret.
   */
  test('TC-PW-16 - Inputul ramane functional la rezolutie mobila (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    await page.fill(INPUT_SELECTOR, 'mobileuser'); // introducere text la dimensiune mobila
    const value = await page.inputValue(INPUT_SELECTOR);
    expect(value).toBe('mobileuser');               // textul trebuie retinut corect
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled(); // butonul trebuie activat
  });

  /**
   * TC-PW-17 — Functionalitate la rezolutie tableta.
   * Aceleasi verificari de interactivitate ca TC-PW-16, dar la 768×1024 (tableta portret).
   * Rezolutiile de tableta sunt adesea "punctul de rupere" al layout-urilor responsive.
   */
  test('TC-PW-17 - Inputul ramane functional la rezolutie tableta (768x1024)', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    await page.fill(INPUT_SELECTOR, 'tabletuser'); // introducere text la dimensiune tableta
    const value = await page.inputValue(INPUT_SELECTOR);
    expect(value).toBe('tabletuser');
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled();
  });

});
