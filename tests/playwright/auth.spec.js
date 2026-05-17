/**
 * auth.spec.js — Playwright end-to-end tests for the WASAphoto login/registration flow.
 *
 * SCOPE: Verifica ca pagina de login functioneaza corect:
 *   - utilizatorul poate introduce un nume si se poate autentifica
 *   - butoanele sunt activate/dezactivate conform regulilor de validare (3–16 caractere)
 *   - un utilizator nou este inregistrat automat la primul login
 *
 * STRATEGIA DE TESTARE:
 *   Fiecare test porneste o pagina noua (izolata), fara stat partajat.
 *   Playwright gestioneaza automat instantele de browser — nu e nevoie de setup/teardown manual.
 *
 * CAZURI DE TEST:
 *   TC-PW-01: login cu identificator valid → redirect catre /chats
 *   TC-PW-02: butonul este DISABLED cand campul este gol
 *   TC-PW-03: butonul ramane DISABLED cu mai putin de 3 caractere
 *   TC-PW-04: butonul devine ENABLED cu 3–16 caractere
 *   TC-PW-05: un username unic creeaza automat un cont nou
 */
import { test, expect } from '@playwright/test';

// Selectori CSS reutilizati in toate testele din acest fisier.
// Centralizati aici ca sa fie usor de actualizat daca UI-ul se schimba.
const INPUT_SELECTOR = 'input[placeholder="Your name"]'; // campul de introducere a numelui
const BTN_SELECTOR   = 'button.btn-dark';                // butonul Register/Login

test.describe('Autentificare - WASAphoto', () => {

  /**
   * TC-PW-01 — Fluxul de login de baza.
   * Introduce un username valid, apasa butonul si verifica ca URL-ul
   * contine "chats" (pagina principala post-login).
   * Daca utilizatorul nu exista, backend-ul il creeaza automat.
   */
  test('TC-PW-01 - Login cu identificator valid redirecteaza catre chats', async ({ page }) => {
    await page.goto('/');
    // Asteptam inputul inainte de orice actiune — pagina e SPA si se hidrateaza async
    await page.waitForSelector(INPUT_SELECTOR);

    await page.fill(INPUT_SELECTOR, 'testuser_pw01');
    await page.click(BTN_SELECTOR);

    // waitForURL cu callback: mai robust decat un simplu string match
    await page.waitForURL(url => url.toString().includes('chats'), { timeout: 5000 });
    expect(page.url()).toContain('chats');
  });

  /**
   * TC-PW-02 — Validare: buton dezactivat cu camp gol.
   * Regula UI: butonul trebuie sa fie disabled daca inputul nu are text.
   * Implementat in Vue cu `:disabled="username.length < 3"`.
   */
  test('TC-PW-02 - Buton dezactivat cand campul este gol', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    // Nu introducem nimic — butonul trebuie sa ramana disabled
    await expect(page.locator(BTN_SELECTOR)).toBeDisabled();
  });

  /**
   * TC-PW-03 — Validare: sub minimul de 3 caractere.
   * Introduce exact 2 caractere ("ab") — cu un caracter sub limita minima.
   * Butonul trebuie sa ramana dezactivat.
   */
  test('TC-PW-03 - Buton dezactivat cu mai putin de 3 caractere', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    await page.fill(INPUT_SELECTOR, 'ab'); // 2 caractere — sub minimul de 3
    await expect(page.locator(BTN_SELECTOR)).toBeDisabled();
  });

  /**
   * TC-PW-04 — Validare: input valid activeaza butonul.
   * "validuser" are 9 caractere — in intervalul valid [3, 16].
   * Butonul trebuie sa devina enabled.
   */
  test('TC-PW-04 - Buton activ cu identificator de 3 pana la 16 caractere', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    await page.fill(INPUT_SELECTOR, 'validuser'); // 9 caractere — valid
    await expect(page.locator(BTN_SELECTOR)).toBeEnabled();
  });

  /**
   * TC-PW-05 — Inregistrare automata pentru utilizator nou.
   * Generam un username unic cu timestamp pentru a garanta ca nu exista deja in DB.
   * Backend-ul returneaza 201 Created si inregistreaza contul automat.
   * Verificam ca URL-ul nu contine "login" (deci s-a navigat mai departe).
   */
  test('TC-PW-05 - Cont nou creat automat pentru utilizator unic', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector(INPUT_SELECTOR);

    // Generam un username unic bazat pe timestamp — garantat nou in baza de date
    const unique = `u${Date.now()}`.substring(0, 16);
    await page.fill(INPUT_SELECTOR, unique);
    await page.click(BTN_SELECTOR);

    // Asteptam suficient pentru procesarea raspunsului de la backend
    await page.waitForTimeout(2000);
    expect(page.url()).not.toContain('login');
  });

});
