/**
 * navigation.spec.js — Playwright e2e tests for post-login navigation in WASAphoto.
 *
 * SCOPE: Verifica comportamentul aplicatiei dupa autentificare:
 *   - navbar-ul este randat si contine brandul corect
 *   - navigarea prin butoanele din navbar functioneaza
 *   - rutele inexistente sunt gestionate elegant (404)
 *   - logout-ul curata sesiunea si redirectioneaza la login
 *
 * DEPENDINTA: Toate testele din aceasta suita (exceptand TC-PW-09) necesita
 * un backend Go pornit pe portul 3000 si frontend Vue pe portul 8081.
 *
 * CAZURI DE TEST:
 *   TC-PW-06: navbar-ul este vizibil dupa autentificare
 *   TC-PW-07: brandul "WASAphoto" apare in navbar
 *   TC-PW-08: click pe butonul de profil navigheaza la /users/:id
 *   TC-PW-09: o ruta inexistenta afiseaza mesajul de eroare 404
 *   TC-PW-10: logout redirectioneaza la pagina de login
 */
import { test, expect } from '@playwright/test';

const INPUT_SELECTOR = 'input[placeholder="Your name"]';
const BTN_SELECTOR   = 'button.btn-dark';

/**
 * Helper reutilizat de toate testele care necesita o sesiune autentificata.
 * Navigheaza la pagina de login, completeaza formularul si asteapta redirect-ul
 * la pagina de chats inainte de a continua cu testul.
 *
 * @param {import('@playwright/test').Page} page - instanta de pagina Playwright
 * @param {string} username - username-ul de folosit (diferit per test pentru izolare)
 */
async function login(page, username = 'navuser_pw') {
  await page.goto('/');
  await page.waitForSelector(INPUT_SELECTOR);
  await page.fill(INPUT_SELECTOR, username);
  await page.click(BTN_SELECTOR);
  // Asteptam URL-ul sa contina "chats" inainte sa continuam — garanteaza ca login-ul s-a terminat
  await page.waitForURL(url => url.toString().includes('chats'), { timeout: 5000 });
}

test.describe('Navigare - WASAphoto', () => {

  /**
   * TC-PW-06 — Navbar vizibil dupa autentificare.
   * Navbar-ul cu clasa Bootstrap "navbar" trebuie sa apara imediat ce
   * utilizatorul este redirectionat la pagina de chats.
   */
  test('TC-PW-06 - Navbar vizibil dupa autentificare', async ({ page }) => {
    await login(page, 'navtest06pw');
    // nav.navbar e elementul root al componentei Navbar.vue
    await expect(page.locator('nav.navbar')).toBeVisible();
  });

  /**
   * TC-PW-07 — Brandul WASAphoto in navbar.
   * Elementul .navbar-brand trebuie sa contina textul "WASAphoto".
   * Testeaza ca brandul nu a fost sters sau modificat accidental.
   */
  test('TC-PW-07 - Brandul WASAphoto este afisat in navbar', async ({ page }) => {
    await login(page, 'navtest07pw');
    const brand = page.locator('.navbar-brand');
    await expect(brand).toBeVisible();
    await expect(brand).toContainText('WASAphoto'); // verificare pe text, nu pe clasa
  });

  /**
   * TC-PW-08 — Navigare la profilul utilizatorului.
   * Al doilea buton din navbar (index 1) este butonul de profil.
   * Click pe el trebuie sa navigheze la /users/:userId.
   */
  test('TC-PW-08 - Click pe profil redirecteaza catre pagina utilizatorului', async ({ page }) => {
    await login(page, 'navtest08pw');
    // nav button include si butonul hidden de Search → folosim clasa specifica .my-trnsp-btn
    // ordinea: nth(0)=chats, nth(1)=profil, nth(2)=logout
    const profileBtn = page.locator('button.my-trnsp-btn').nth(1);
    await profileBtn.click();
    await page.waitForTimeout(1000); // timp scurt pentru navigarea client-side
    expect(page.url()).toContain('users');
  });

  /**
   * TC-PW-09 — Ruta inexistenta → pagina 404.
   * Vue Router are o ruta catch-all "/:catchAll(.*)" care randeaza PageNotFoundView.
   * Testul verifica ca textul "doesn't exist" apare in pagina.
   * Nu necesita login — 404 apare si pe utilizator neautentificat.
   */
  test('TC-PW-09 - Ruta inexistenta afiseaza mesajul de eroare 404', async ({ page }) => {
    // IMPORTANT: App.vue mounted() redirectioneaza la /login daca nu exista token.
    // Deci pagina 404 este accesibila DOAR dupa autentificare.
    await login(page, 'navtest09pw');
    // Navigate to an invalid hash route — Vue Router activeaza catch-all /:catchAll(.*) → PageNotFoundView
    await page.goto('/#/ruta-inexistenta-xyz');
    // Asteptam elementul .pntf-text din PageNotFoundView.vue (token exista → nu mai redirectioneaza)
    await page.waitForSelector('.pntf-text', { timeout: 5000 });
    const text = await page.locator('body').innerText();
    // Mesajul exact din PageNotFoundView.vue: "Oops! The requested page doesn't exist."
    expect(text).toContain("doesn't exist");
  });

  /**
   * TC-PW-10 — Logout curata sesiunea.
   * Ultimul buton din navbar este butonul de logout.
   * Click pe el trebuie sa stearga token-ul din localStorage
   * si sa redirectioneze la /login.
   */
  test('TC-PW-10 - Logout redirecteaza catre pagina de login', async ({ page }) => {
    await login(page, 'navtest10pw');
    // last() = ultimul buton din navbar = logout
    const logoutBtn = page.locator('nav button').last();
    await logoutBtn.click();
    // Asteptam redirectionarea explicita la /login
    await page.waitForURL(url => url.toString().includes('login'), { timeout: 3000 });
    expect(page.url()).toContain('login');
  });

});
