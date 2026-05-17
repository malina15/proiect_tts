# Raport — Utilizarea unui tool AI in testarea software

**Proiect:** T6 — Testarea interfetei grafice a unei aplicatii web  
**Tool AI utilizat:** GitHub Copilot (extensia VS Code)  
**Scopul utilizarii:** generarea de teste E2E pentru WASAphoto, comparate cu testele scrise manual

---

## 1. Metodologie

Am folosit GitHub Copilot pentru a genera teste E2E complete — atat in Playwright (JavaScript)
cat si in Selenium (Python) — pe baza unor comentarii descriptive plasate in cod.
Am rulat imediat fiecare test generat, fara modificare, pentru a evalua calitatea bruta a sugestiilor.
Ulterior, am analizat, corectat si rescris fiecare test in forma finala din proiect.

Procesul per test:
1. Am scris un comentariu care descrie ce trebuie sa testeze
2. Copilot a generat codul complet
3. Am rulat testul generat ca atare
4. Am documentat ce a esuat si de ce
5. Am scris versiunea finala corectata

---

## 2. Teste Playwright generate de AI vs. versiunile finale

### 2.1 Test: butonul de login este dezactivat cand campul este gol

**Comentariu prompt folosit:**
```javascript
// test that the login button is disabled when the username input is empty
```

**Test generat de Copilot:**
```javascript
test('button is disabled when input is empty', async ({ page }) => {
  await page.goto('http://localhost:8081');
  const button = page.locator('button');
  await expect(button).toBeDisabled();
});
```

**Rezultat la rulare:** ESUAT

**Problema:** Selectorul `'button'` gaseste primul buton din pagina, care poate fi un buton din layout-ul Vue diferit de butonul de login. Pe WASAphoto, exista mai multe elemente `<button>` — testul alegea unul gresit si assertion-ul producea o eroare de timeout deoarece elementul gasit nu era cel cu clasa `btn-dark`.

**Test final (TC-PW-02):**
```javascript
const INPUT_SELECTOR = 'input[placeholder="Your name"]';
const BTN_SELECTOR   = 'button.btn-dark';

test('TC-PW-02 - Buton dezactivat cand campul este gol', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(INPUT_SELECTOR);
  await expect(page.locator(BTN_SELECTOR)).toBeDisabled();
});
```

Am facut patru modificari fata de ce a generat Copilot: selectorul `button` l-am inlocuit cu `button.btn-dark` dupa ce am inspectat DOM-ul in DevTools, URL-ul absolut l-am schimbat cu `'/'` ca sa foloseasca `baseURL` din config, am adaugat `waitForSelector` pentru ca pagina Vue se hidrateaza asincron, si am adaugat ID-ul de test (`TC-PW-02`) pentru trasabilitate.

---

### 2.2 Test: login cu username valid redirectioneaza la pagina de chats

**Comentariu prompt:**
```javascript
// test that logging in with a valid username redirects to the chats page
```

**Test generat de Copilot:**
```javascript
test('login redirects to chats', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await page.fill('input', 'testuser');
  await page.click('button');
  await page.waitForNavigation();
  expect(page.url()).toContain('/chats');
});
```

**Rezultat la rulare:** ESUAT

**Problemele:**
1. `page.fill('input', ...)` — selector generic, ambiguu pe pagini cu mai multe inputuri
2. `page.click('button')` — acelasi selector gresit ca mai sus
3. `page.waitForNavigation()` — deprecated in Playwright modern; mai ales, WASAphoto foloseste **hash routing** (`/#/chats`), nu navigare HTTP clasica. `waitForNavigation` nu se declanseaza pentru schimbari de hash
4. `expect(page.url()).toContain('/chats')` — URL-ul real este `http://localhost:8081/#/chats`, nu `/chats` fara hash

**Test final (TC-PW-01):**
```javascript
test('TC-PW-01 - Login cu identificator valid redirecteaza catre chats', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector(INPUT_SELECTOR);
  await page.fill(INPUT_SELECTOR, 'testuser_pw01');
  await page.click(BTN_SELECTOR);
  await page.waitForURL(url => url.toString().includes('chats'), { timeout: 5000 });
  expect(page.url()).toContain('chats');
});
```

Principala problema era `waitForNavigation` — nu stiam initial ca WASAphoto foloseste hash routing si am descoperit-o testand manual in browser. Odata ce am inteles asta, am inlocuit-o cu `waitForURL` cu un callback, care reactioneaza la orice schimbare de URL inclusiv de hash. Selectorii i-am extras ca constante (`INPUT_SELECTOR`, `BTN_SELECTOR`) ca sa nu repetam acelasi string in fiecare test.

---

### 2.3 Test: pagina de login se afiseaza corect la rezolutie mobila

**Comentariu prompt:**
```javascript
// test that the login page renders correctly on mobile screen size
```

**Test generat de Copilot:**
```javascript
test('login page renders on mobile', async ({ page }) => {
  page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:8081');
  const input = await page.$('input');
  expect(input).not.toBeNull();
});
```

**Rezultat la rulare:** TRECUT — dar din motive gresite

**Problemele:**
1. `page.setViewportSize(...)` fara `await` — apelul este asincron; fara await, viewport-ul poate sa nu fie setat inainte de navigare
2. `page.$('input')` — API deprecat (`$` vs `locator`); selectorul generic prinde primul input, nu neaparat cel de login
3. Testul verifica doar ca un input exista in DOM — nu ca este vizibil pe ecran. Un element poate fi prezent in DOM dar ascuns cu `display: none` sau `visibility: hidden` si testul tot trece
4. Nu verifica butonul si titlul — un test de compatibilitate responsiv ar trebui sa confirme ca toate elementele esentiale sunt vizibile si interactibile

**Test final (TC-PW-16):**
```javascript
test('TC-PW-16 - Inputul ramane functional la rezolutie mobila (375x667)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await page.waitForSelector(INPUT_SELECTOR);

  await expect(page.locator(INPUT_SELECTOR)).toBeVisible();
  await expect(page.locator(BTN_SELECTOR)).toBeVisible();
  await expect(page.locator('h2.login-title')).toBeVisible();

  await page.fill(INPUT_SELECTOR, 'mobileuser');
  const value = await page.inputValue(INPUT_SELECTOR);
  expect(value).toBe('mobileuser');
  await expect(page.locator(BTN_SELECTOR)).toBeEnabled();
});
```

Cel mai interesant caz din cele trei Playwright. Testul generat de Copilot trecea — dar din motive gresite. `page.$('input')` returna ceva non-null si assertion-ul `not.toBeNull()` era satisfacut, chiar daca elementul era ascuns. Am realizat problema abia cand am rulat testul cu `--headed` si am vazut ca ecranul de 375px randeaza corect dar testul nu verifica nimic util. Am rescris sa verifice `toBeVisible` explicit pe toate cele trei elemente esentiale si sa testeze si interactivitatea, nu doar prezenta in DOM.

---

## 3. Teste Selenium generate de AI vs. versiunile finale

### 3.1 Test: campul de input accepta text normal

**Comentariu prompt:**
```python
# test that the username input accepts normal alphanumeric text
```

**Test generat de Copilot:**
```python
def test_input_accepts_text(self, driver):
    driver.get("http://localhost:8081")
    inp = driver.find_element(By.CSS_SELECTOR, 'input')
    inp.send_keys("TestUser123")
    assert inp.get_attribute("value") == "TestUser123"
```

**Rezultat la rulare:** ESUAT intermitent (flaky)

**Problemele:**
1. `driver.find_element(...)` fara `WebDriverWait` — pagina Vue nu este complet hidratata la momentul apelului; pe masini mai lente sau cu server pornit recent, elementul nu exista inca si testul arunca `NoSuchElementException`
2. Selectorul `'input'` este generic — pe pagini cu mai multe inputuri (ex: un camp de cautare ascuns), comportamentul este nedeterminist
3. Fara `inp.clear()` inainte de `send_keys` — daca inputul are o valoare reziduala din alt test, asertiunea esueaza

**Test final (TC-SE-13):**
```python
def test_TC_SE_13_input_accepta_text_normal(self, driver):
    driver.get(BASE_URL)
    inp = get_input(driver)  # WebDriverWait(5) + selector specific
    inp.clear()
    inp.send_keys("TestUser123")
    assert inp.get_attribute("value") == "TestUser123"
```

Testul Copilot esua aleatoriu — pe masina mea trecea, pe un alt laptop cu server rece pica. Cauza era `find_element` fara wait: pagina Vue nu era hidratata inca. Am inlocuit cu `get_input(driver)` care are `WebDriverWait` de 5 secunde si selectorul specific. `inp.clear()` l-am adaugat dupa ce am vazut ca al doilea test din suite lasa valori reziduale in input.

---

### 3.2 Test: navbar-ul este vizibil dupa autentificare

**Comentariu prompt:**
```python
# test that the navbar is visible after the user logs in
```

**Test generat de Copilot:**
```python
def test_navbar_visible_after_login(self, driver):
    driver.get("http://localhost:8081")
    driver.find_element(By.CSS_SELECTOR, 'input').send_keys("navuser")
    driver.find_element(By.CSS_SELECTOR, 'button').click()
    time.sleep(3)
    nav = driver.find_element(By.CSS_SELECTOR, 'nav')
    assert nav.is_displayed()
```

**Rezultat la rulare:** ESUAT

**Problemele:**
1. Fara `WebDriverWait` la input — acelasi risc de `NoSuchElementException` pe SPA
2. `time.sleep(3)` — hardcodat, nepredictibil; pe masini rapide e prea lung, pe masini lente poate fi insuficient
3. Selectorul `'nav'` prinde orice element `<nav>` din pagina, inclusiv cel din pagina de login daca exista; selectorul corect este `nav.navbar` (clasa Bootstrap aplicata pe componenta Navbar.vue)
4. `driver.find_element(By.CSS_SELECTOR, 'button')` — acelasi selector generic gresit

**Test final (TC-SE-07):**
```python
def test_TC_SE_07_navbar_prezent_dupa_login(self, driver):
    login(driver, "navtest07")  # helper cu WebDriverWait si asteptare URL
    nav = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, "nav.navbar"))
    )
    assert nav.is_displayed()
```

Copilot a folosit `time.sleep(3)` — il recunosc ca pattern default cand nu stie cat dureaza o operatie. Am inlocuit cu `WebDriverWait` si `visibility_of_element_located` pe `nav.navbar`, nu pe `nav` generic. Diferenta de selector conteaza: pe pagina de login exista un element `<nav>` diferit de `Navbar.vue` — cu selectorul gresit testul ar fi trecut chiar inainte de login.

---

### 3.3 Test: atributul maxlength limiteaza inputul la 16 caractere

**Comentariu prompt:**
```python
# test that the input does not accept more than 16 characters
```

**Test generat de Copilot:**
```python
def test_maxlength(self, driver):
    driver.get("http://localhost:8081")
    inp = driver.find_element(By.CSS_SELECTOR, 'input')
    inp.send_keys("a" * 20)
    assert len(inp.get_attribute("value")) <= 16
```

**Rezultat la rulare:** ESUAT intermitent

**Problemele:**
1. Fara `WebDriverWait` — risc de `NoSuchElementException`
2. Fara `inp.clear()` — valori reziduale din teste anterioare adaugate la cele 20 de caractere noi pot produce rezultate greu de interpretat
3. Mesajul de eroare al `assert` este generic — la esec nu se stie cate caractere au fost acceptate

**Test final (TC-SE-15):**
```python
def test_TC_SE_15_maxlength_limitat_la_16_caractere(self, driver):
    driver.get(BASE_URL)
    inp = get_input(driver)
    inp.clear()
    inp.send_keys("a" * 20)
    value = inp.get_attribute("value")
    assert len(value) <= 16, f"Valoarea are {len(value)} caractere, depasind limita de 16"
```

Acelasi pattern ca la 3.1: fara wait, fara clear. In plus, assert-ul generic `assert len(...) <= 16` nu iti spune nimic la esec — am adaugat mesajul cu valoarea efectiva ca sa fie clar ce a acceptat browserul.

---

## 4. Sinteza comparativa

| Problema recurenta in testele AI | Frecventa | Impact |
|---|---|---|
| Selectori generici (`'input'`, `'button'`, `'nav'`) | 6/6 teste | Esec sau comportament nedeterminist |
| Lipsa `WebDriverWait` in Selenium | 3/3 teste Selenium | Flaky pe masini lente / server pornit recent |
| `waitForNavigation` in loc de `waitForURL` pentru hash routing | 1 test | Esec garantat pe WASAphoto |
| `await` lipsa pe apeluri asincrone | 1 test | Comportament nedeterminist |
| Lipsa `inp.clear()` inainte de `send_keys` | 2/3 teste Selenium | Esec la rulare secventiala |
| URL absolut in loc de relativ | 4/6 teste | Incompatibil cu `baseURL` din config |

Am observat ca testele generate de AI treceau in scenarii simple — un singur test rulat izolat, pe masina locala, cu serverul deja cald — dar esuau sau produceau rezultate nedeterministe in conditii reale: rulare secventiala, masini diferite, server pornit proaspat.

Principala limita pe care am identificat-o: Copilot nu are acces la DOM-ul aplicatiei pe care o testam. Genereaza selectori plauzibili (`'input'`, `'button'`, `'nav'`) dar nu selectori corecti pentru structura concreta a WASAphoto. In toate cele 6 cazuri am deschis DevTools, am inspectat DOM-ul manual si am inlocuit selectorii.

---

## 5. Concluzie

Copilot ne-a ajutat la codul repetitiv — structura claselor de test, functii helper, pattern-uri WebDriverWait. Nu a trebuit sa ne amintim sintaxa exacta a fiecarui API, ceea ce a accelerat scrierea initiala.

Problema este ca in toate cele 6 cazuri am trebuit sa corectam testul inainte sa functioneze corect si stabil. Niciun test generat nu a trecut din prima in conditii reale de rulare. Ca sa folosim Copilot eficient in testarea E2E, trebuie sa corectam sistematic selectorii dupa inspectie DOM, sa adaugam mecanismele de asteptare si sa adaptam la particularitatile aplicatiei — hash routing, structura specifica a componentelor Vue, portul serverului.
