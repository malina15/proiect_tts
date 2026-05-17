/**
 * form-validation.spec.js — Playwright e2e tests for login form input constraints.
 *
 * SCOPE: Verifica regulile de validare ale campului de username din pagina de login:
 *   - limita minima: 3 caractere
 *   - limita maxima: 16 caractere (enforced prin atribut HTML maxlength)
 *   - caractere speciale acceptate: underscore (_) si cratima (-)
 *   - titlul paginii este corect randat
 *
 * TEHNICA DE TESTARE:
 *   Toate testele folosesc test.beforeEach() pentru a naviga la pagina de login
 *   inainte de fiecare test — elimina duplicarea codului de setup.
 *
 * CAZURI DE TEST:
 *   TC-PW-11: exact 3 caractere (minimul valid) activeaza butonul
 *   TC-PW-12: exact 16 caractere (maximul valid) activeaza butonul
 *   TC-PW-13: atribut maxlength blocheaza input mai lung de 16 caractere
 *   TC-PW-14: underscore si cratima sunt acceptate
 *   TC-PW-15: titlul paginii "WASAphoto Login" este vizibil
 */
import { test, expect } from '@playwright/test';

const INPUT_SELECTOR = 'input[placeholder="Your name"]';
const BTN_SELECTOR   = 'button.btn-dark';

test.describe('Validare formulare - WASAphoto', () => {

  /**
   * Setup comun: navigheaza la login si asteapta inputul inainte de fiecare test.
   * test.beforeEach ruleaza automat inaintea fiecarui test din acest describe block.
   */
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);
  });

  /**
   * TC-PW-11 — Minimul valid: exact 3 caractere.
   * Testeaza boundary value: valoarea de la granita inferioara a domeniului valid.
   * 3 caractere = exact minimul → butonul TREBUIE activat.
   */
  test('TC-PW-11 - Input accepta exact 3 caractere (minim valid) si activeaza butonul', async ({ page }) => {
    await page.fill(INPUT_SELECTOR, 'abc'); // exact 3 caractere — granita inferioara
    const value = await page.inputValue(INPUT_SELECTOR);
    expect(value).toBe('abc');
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled(); // butonul trebuie activat
  });

  /**
   * TC-PW-12 — Maximul valid: exact 16 caractere.
   * Testeaza boundary value: valoarea de la granita superioara a domeniului valid.
   * 16 caractere = exact maximul → butonul TREBUIE activat si inputul nu trebuie trunchiat.
   */
  test('TC-PW-12 - Input accepta 16 caractere (maxim valid) si activeaza butonul', async ({ page }) => {
    await page.fill(INPUT_SELECTOR, 'a'.repeat(16)); // exact 16 caractere — granita superioara
    const value = await page.inputValue(INPUT_SELECTOR);
    expect(value.length).toBe(16); // verificam ca nu s-au pierdut caractere
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled();
  });

  /**
   * TC-PW-13 — Atribut maxlength: HTML blocheaza input > 16 caractere.
   * Validare la nivel de HTML (nu JavaScript): <input maxlength="16">.
   * Incercam sa introducem 20 de caractere — browser-ul trebuie sa retina maxim 16.
   * Acesta este un test de tip "constraint enforcement" — verifica ca limitarea exista in UI.
   */
  test('TC-PW-13 - Atributul maxlength limiteaza inputul la 16 caractere', async ({ page }) => {
    await page.fill(INPUT_SELECTOR, 'a'.repeat(20)); // 20 caractere — peste limita
    const value = await page.inputValue(INPUT_SELECTOR);
    // Browser-ul trebuie sa fi trunchiat la 16
    expect(value.length).toBeLessThanOrEqual(16);
  });

  /**
   * TC-PW-14 — Caractere speciale: underscore si cratima.
   * Backend-ul accepta [a-zA-Z0-9_-] pentru username-uri.
   * Testul verifica ca UI-ul nu filtreaza aceste caractere speciale valide.
   */
  test('TC-PW-14 - Input accepta underscore si cratima', async ({ page }) => {
    await page.fill(INPUT_SELECTOR, 'user_test-01'); // 12 caractere cu _ si -
    const value = await page.inputValue(INPUT_SELECTOR);
    expect(value).toBe('user_test-01'); // caracterele speciale trebuie pastrate intact
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled();
  });

  /**
   * TC-PW-15 — Titlul paginii de login.
   * Elementul h2.login-title trebuie sa fie vizibil si sa contina textul exact.
   * Testeaza ca componenta LoginView.vue randeaza corect header-ul.
   */
  test('TC-PW-15 - Titlul paginii de login este vizibil si corect', async ({ page }) => {
    await expect(page.locator('h2.login-title')).toBeVisible();
    await expect(page.locator('h2.login-title')).toContainText('WASAphoto Login');
  });

});
