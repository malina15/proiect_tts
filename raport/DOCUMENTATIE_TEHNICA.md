# Documentatie Tehnica — Testarea Interfetelor Grafice Web
## Selenium vs Playwright: Teorie, Arhitectura si Comparatie

---

## 1. Contextul proiectului

**In cadrul temei T6** din cursul de Testarea Tehnicilor Software (TTS) am realizat o comparatie practica
intre doua framework-uri de testare automata a interfetelor grafice web:

| Aspect | Detalii |
|--------|---------|
| Subiect testat (SUT) | WASAphoto — retea sociala + messenger, Go backend + Vue 3 frontend |
| Framework 1 | **Selenium WebDriver** (Python + pytest) |
| Framework 2 | **Playwright** (JavaScript + @playwright/test) |
| Numar teste Selenium | 15 (TC-SE-01 … TC-SE-15) |
| Numar teste Playwright | 17 (TC-PW-01 … TC-PW-17 + 4 viewport parametrizate) |

Nu am livrat WASAphoto ca produs final — am folosit-o ca aplicatie cobai. Livrabilul real al acestei lucrari este studiul comparativ.

---

## 2. Ce este testarea end-to-end (E2E)?

**Testarea E2E** (end-to-end) simuleaza comportamentul unui utilizator real in browser.
In testele noastre, navigam la o pagina, completam un formular, apasam butoane si verificam rezultatele.

Spre deosebire de:
- **Unit tests** — testeaza o functie izolata, fara browser, fara retea
- **Integration tests** — testeaza mai multe module impreuna, dar tot fara UI
- **E2E tests** — testeaza intregul stack: browser → frontend → backend → baza de date

```
                    ┌─────────────────────────────────────────┐
                    │           PIRAMIDA DE TESTARE           │
                    │                                         │
                    │              ▲ E2E (putine, lente)      │
                    │             ▲▲▲                         │
                    │            ▲▲▲▲▲ Integration            │
                    │           ▲▲▲▲▲▲▲                       │
                    │          ▲▲▲▲▲▲▲▲▲ Unit (multe, rapide) │
                    └─────────────────────────────────────────┘
```

Testele noastre sunt **E2E**: pornim un browser real (Chrome headless),
accesam aplicatia la `http://localhost:8081` si interactionam cu ea ca un utilizator real.

---

## 3. Selenium WebDriver

### 3.1 Istoric si arhitectura

Selenium a aparut in 2004 (creat de Jason Huggins la ThoughtWorks). Este cel mai vechi si
mai raspandit framework de automatizare browser.

```
┌──────────────────────────────────────────────────────┐
│                  ARHITECTURA SELENIUM                │
│                                                      │
│  Test Python  ──→  WebDriver API  ──→  ChromeDriver  │
│  (pytest)          (selenium lib)      (binar local) │
│                                              │        │
│                                              ▼        │
│                                        Chrome Browser │
│                                        (headless)     │
└──────────────────────────────────────────────────────┘
```

**Componente cheie:**
- **WebDriver** — interfata Python care trimite comenzi HTTP la driverul browserului
- **ChromeDriver** — binar care "intelege" comenzile WebDriver si controleaza Chrome
- **webdriver-manager** — librarie Python care descarca automat versiunea corecta de ChromeDriver
- **pytest** — framework de rulare si raportare a testelor

### 3.2 Protocolul W3C WebDriver

Selenium comunica cu browserul prin **W3C WebDriver Protocol** — un standard HTTP REST.
Fiecare comanda este un request HTTP:

```
POST /session/{sessionId}/element         → gaseste un element
POST /session/{sessionId}/element/{id}/click → click pe element
GET  /session/{sessionId}/url             → citeste URL-ul curent
```

Aceasta inseamna ca Selenium este **independent de browser** — acelasi cod Python
poate controla Chrome, Firefox, Safari, Edge.

### 3.3 Localizatori (Locators)

Selenium ofera mai multe strategii pentru a gasi elemente in pagina:

| Strategie | Cod Python | Cand se foloseste |
|-----------|-----------|-------------------|
| CSS Selector | `By.CSS_SELECTOR, "button.btn-dark"` | Cea mai rapida, universala |
| XPath | `By.XPATH, "//button[@class='btn-dark']"` | Pentru structuri complexe |
| ID | `By.ID, "my-button"` | Cel mai precis, daca ID-ul e unic |
| Tag Name | `By.TAG_NAME, "body"` | Pentru elemente generice |
| Class Name | `By.CLASS_NAME, "btn-dark"` | Simplu, dar mai fragil |

In acest proiect am folosit exclusiv **CSS Selector** — robust si rapid.

### 3.4 Asteptari explicite vs implicite

**Problema:** Aplicatiile SPA (Vue, React) actualizeaza DOM-ul asincron.
Daca cautam un element imediat dupa click, s-ar putea sa nu existe inca.

**Solutii:**

```python
# GRESIT — time.sleep fix, ineficient si fragil
time.sleep(3)
element = driver.find_element(By.CSS_SELECTOR, "nav.navbar")

# CORECT — WebDriverWait: reincearca la fiecare 500ms pana la timeout
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

element = WebDriverWait(driver, 5).until(
    EC.visibility_of_element_located((By.CSS_SELECTOR, "nav.navbar"))
)
```

**Expected Conditions des folosite:**
- `visibility_of_element_located` — elementul exista SI este vizibil
- `presence_of_element_located` — elementul exista in DOM (poate fi ascuns)
- `element_to_be_clickable` — elementul este vizibil si enabled
- `url_contains(text)` — URL-ul curent contine textul dat

### 3.5 Configurare headless (fara UI)

```python
from selenium.webdriver.chrome.options import Options

options = Options()
options.add_argument("--headless")           # fara fereastra grafica
options.add_argument("--no-sandbox")         # necesar in Docker/CI
options.add_argument("--disable-dev-shm-usage")  # evita erori in containere
```

**De ce headless?** Rulam testele mai rapid si le putem executa in CI/CD (GitHub Actions,
GitLab CI) unde nu exista display grafic.

---

## 4. Playwright

### 4.1 Istoric si arhitectura

Playwright a fost lansat de Microsoft in 2020. A fost creat de fosti ingineri Puppeteer (Google)
si rezolva limitarile istorice ale Selenium.

```
┌─────────────────────────────────────────────────────────┐
│                  ARHITECTURA PLAYWRIGHT                  │
│                                                         │
│  Test JS    ──→  Playwright Node.js  ──→  CDP/WebSocket │
│  (spec.js)       (@playwright/test)        Protocol     │
│                                                │         │
│                                                ▼         │
│                              ┌─────────────────────────┐ │
│                              │ Chromium │Firefox│WebKit│ │
│                              │ (built-in browsers)     │ │
│                              └─────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Diferenta arhitecturala fata de Selenium:**
- Selenium → HTTP REST → ChromeDriver → Chrome
- Playwright → WebSocket → Chrome DevTools Protocol (CDP) → Chrome direct

Comunicarea prin CDP/WebSocket este **mai rapida** si deblocheaza capabilitati pe care Selenium nu le are nativ: interceptarea requesturilor de retea, mock-ul raspunsurilor API sau generarea de PDF.

### 4.2 Auto-waiting (cel mai important avantaj)

Playwright **asteapta automat** ca elementele sa fie gata inainte de orice actiune.
Nu trebuie sa scriem `WebDriverWait` manual:

```javascript
// Playwright — auto-waiting incorporat
await page.click('button.btn-dark');
// Playwright verifica automat: elementul exista? este vizibil? este enabled?
// Daca nu, reincearca pana la actionabilTimeout (default: 30s)

// Selenium — trebuie scris explicit
WebDriverWait(driver, 5).until(
    EC.element_to_be_clickable((By.CSS_SELECTOR, "button.btn-dark"))
)
driver.find_element(By.CSS_SELECTOR, "button.btn-dark").click()
```

### 4.3 Localizatori Playwright

```javascript
// CSS Selector
page.locator('button.btn-dark')
page.locator('input[placeholder="Your name"]')

// Text exact
page.getByText('WASAphoto Login')

// Role (accesibilitate)
page.getByRole('button', { name: 'Login' })

// Test ID (atribut data-testid)
page.getByTestId('login-btn')
```

### 4.4 Multi-browser out of the box

Playwright ruleaza pe trei motoare de browser cu aceeasi instalare:

```javascript
// playwright.config.js
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
]
```

Selenium necesita configurare separata si drivere separate pentru fiecare browser.

### 4.5 Raportare si debugging

Playwright genereaza automat (la esec):
- **Screenshots** — captura ecran in momentul erorarii
- **Videos** — inregistrarea intregului test
- **Traces** — timeline cu toate actiunile, reteaua, DOM snapshot-uri

```javascript
// playwright.config.js
use: {
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  trace: 'on-first-retry',
}
```

Selenium necesita cod suplimentar pentru orice tip de captura.

---

## 5. Studiu comparativ direct

In sectiunile anterioare am descris fiecare framework separat. Acum punem fata in fata
aceleasi probleme rezolvate in ambele framework-uri, pentru a evidentia concret diferentele
de utilitate si usurinta in folosire.

### 5.1 Comparatie pe acelasi caz de test

**Caz de test:** butonul de login trebuie sa fie dezactivat cand campul de username este gol.

**Selenium (Python):**

```python
def test_buton_dezactivat_camp_gol(self, driver):
    driver.get("http://localhost:8081")
    # SPA Vue — DOM-ul nu e gata sincron, trebuie asteptat explicit
    WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located(
            (By.CSS_SELECTOR, 'input[placeholder="Your name"]')
        )
    )
    # Butonul poate exista in DOM dar sa fie dezactivat — presence, nu visibility
    btn = WebDriverWait(driver, 5).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, "button.btn-dark"))
    )
    assert not btn.is_enabled()
```

*12 linii, 2 apeluri WebDriverWait scrise manual.*

**Playwright (JavaScript):**

```javascript
test('buton dezactivat - camp gol', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[placeholder="Your name"]');
    await expect(page.locator('button.btn-dark')).toBeDisabled();
});
```

*4 linii efective, auto-waiting gestionat intern de Playwright.*

---

**Caz de test:** login valid redirectioneaza utilizatorul la pagina principala.

**Selenium:**

```python
def test_login_redirects_to_chats(self, driver):
    driver.get("http://localhost:8081")
    inp = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located(
            (By.CSS_SELECTOR, 'input[placeholder="Your name"]')
        )
    )
    inp.clear()
    inp.send_keys("testuser_se01")
    btn = WebDriverWait(driver, 5).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, "button.btn-dark"))
    )
    btn.click()
    time.sleep(2)  # redirect asincron — Selenium nu stie cand s-a terminat
    assert "chats" in driver.current_url
```

*14 linii, `time.sleep` necesar pentru navigarea SPA.*

**Playwright:**

```javascript
test('login valid redirecteaza catre chats', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('input[placeholder="Your name"]');
    await page.fill('input[placeholder="Your name"]', 'testuser_pw01');
    await page.click('button.btn-dark');
    await page.waitForURL(url => url.toString().includes('chats'), { timeout: 5000 });
    expect(page.url()).toContain('chats');
});
```

*7 linii, `waitForURL` reactioneaza la schimbarea URL-ului fara sleep fix.*

### 5.2 Comparatie pe criterii de utilitate si usurinta in folosire

| Criteriu | Selenium | Playwright |
|---|---|---|
| **Usurinta setup** | Mediu — driver separat per browser, versiuni care trebuie sa se potriveasca | Simpla — `npx playwright install` descarca tot |
| **Usurinta scriere teste** | Medie — fiecare element necesita `WebDriverWait` explicit | Ridicata — auto-waiting, API fluent |
| **Linii de cod / test** | ~12–15 (cu waits) | ~5–8 |
| **Stabilitate (flakiness)** | Risc ridicat daca lipsesc waituri | Risc scazut — waiturile sunt incorporate |
| **Multi-browser** | Driver separat per browser, configurare separata | Chromium + Firefox + WebKit dintr-un singur fisier config |
| **Raportare esec** | Necesita cod suplimentar | Screenshot + video + trace generate automat |
| **Debugging** | Greu — eroarea apare fara context vizual | Usor — trace-ul arata exact ce s-a intamplat si cand |
| **Ecosistem si documentatie** | Vast — 20+ ani, tutoriale pentru orice scenariu | Complet — documentatie oficiala Microsoft, actualizata frecvent |
| **Utilitate pentru SPA moderne** | Posibila, dar necesita disciplina cu waiturile | Naturala — modelul de auto-waiting e proiectat pentru SPA |
| **Utilitate in CI/CD** | Necesita setup explicit headless + driver | Headless by default, browserele sunt incluse |

### 5.3 Cand este mai util fiecare framework

**Alegem Selenium cand:**
- Lucram in Java, C# sau Ruby si avem o suita existenta
- Avem nevoie de testarea browserelor mai vechi (IE 11, versiuni enterprise)
- Rulam Selenium Grid pentru executie distribuita la scara mare
- Trebuie sa integram testele intr-un ecosistem enterprise bazat pe WebDriver

**Alegem Playwright cand:**
- Aplicatia noastra este o SPA (Vue, React, Angular) cu navigare asincrona
- Lucram cu JavaScript/TypeScript deja (frontend)
- Avem cerinta de compatibilitate cross-browser (Chromium/Firefox/Safari)
- Dorim teste stabile fara efort suplimentar de gestionare a timpilor de asteptare

---

## 6. Motivarea alegerii Playwright

Am ales Playwright ca framework principal din trei motive legate direct de cum functioneaza WASAphoto.

**Cross-browser fara bataie de cap**

Cerinta noastra include verificarea compatibilitatii in browsere diferite. Cu Playwright, acoperim Chromium, Firefox si WebKit dintr-un singur `playwright.config.js`. Cu Selenium, am fi gestionat trei drivere separate — ChromeDriver, GeckoDriver, SafariDriver — cu versiuni care trebuie tinute sincronizate manual cu browserele instalate. Am trecut prin asta la alte proiecte si e o sursa constanta de erori care nu au nimic de-a face cu codul de test.

**WASAphoto este SPA, iar Selenium nu e proiectat pentru asta**

Toate tranzitiile de pagina, actualizarile de UI si raspunsurile API din WASAphoto se petrec asincron. In Selenium, asta inseamna `WebDriverWait` inaintea fiecarei interactiuni — responsabilitatea ne revine noua, nu framework-ului. O singura omisiune produce un test care trece uneori si pica alteori, fara legatura cu starea reala a aplicatiei. In Playwright, fiecare actiune (`click`, `fill`, `expect`) asteapta automat ca elementul sa fie gata.

**Stim imediat ce a picat si de ce**

La orice test care esueaza, Playwright salveaza automat un screenshot, un video al rularii si un trace complet — timeline cu toate actiunile, request-urile de retea si snapshot-uri DOM. Nu am scris nicio linie de cod pentru asta. In Selenium, captura de ecran la esec necesita un hook `pytest` separat, iar video sau trace nu exista nativ.

Am inclus Selenium pentru studiul comparativ si ramane o optiune valida in contextele descrise in sectiunea 5.3. Alegerea Playwright nu e o judecata de calitate absoluta — e o potrivire mai buna cu aplicatia concreta pe care am testat-o.

---

## 7. Tehnici de testare aplicate

### 7.1 Boundary Value Analysis (Analiza valorilor la frontiera)

Am aplicat aceasta tehnica in testele de validare formular. Campul de username accepta [3, 16] caractere.
Testam la granite:

```
                    Domeniu valid
         ◄──────────────────────────────►
         │                              │
─────────┼──────────────────────────────┼─────────
       N=2  N=3                    N=16  N=17
         ↑    ↑                      ↑    ↑
      invalid valid              valid invalid
      (TC-03) (TC-11)           (TC-12) (TC-13)
```

| Test | Valoare | Rezultat asteptat |
|------|---------|-------------------|
| TC-SE-03 / TC-PW-03 | 2 caractere | Buton dezactivat |
| TC-SE-13 / TC-PW-11 | 3 caractere | Buton activ |
| TC-SE-13 / TC-PW-12 | 16 caractere | Buton activ |
| TC-SE-15 / TC-PW-13 | 20 caractere | Trunchiat la 16 |

### 7.2 Equivalence Partitioning (Partitionarea echivalentei)

Am impartit domeniul de input in clase:
- **Clasa invalida inferioara**: 0–2 caractere → buton disabled
- **Clasa valida**: 3–16 caractere → buton enabled
- **Clasa invalida superioara**: >16 caractere → respins de browser (maxlength)

### 7.3 Smoke Tests

TC-SE-02 (inputul e vizibil) si TC-PW-01 (login de baza) sunt **smoke tests** —
verificari minimale ca aplicatia functioneaza deloc. Daca esueaza, nu are sens
sa rulam restul suitei.

### 7.4 Regression Tests

Toate testele pe care le-am scris sunt de tip **regresie**: dupa fiecare modificare a codului,
re-verificam ca functionalitatile existente nu s-au stricat.

---

## 8. Structura proiectului de testare

```
proiect_tts/
├── tests/
│   ├── playwright/
│   │   ├── auth.spec.js          ← TC-PW-01…05: autentificare
│   │   ├── navigation.spec.js    ← TC-PW-06…10: navigare post-login
│   │   ├── form-validation.spec.js ← TC-PW-11…15: validare formular
│   │   └── compatibility.spec.js ← TC-PW-VP-* + TC-PW-16…17: viewport
│   └── selenium/
│       ├── conftest.py           ← fixtures pytest (WebDriver setup)
│       ├── test_auth.py          ← TC-SE-01…06: autentificare
│       ├── test_navigation.py    ← TC-SE-07…12: navigare + performanta
│       └── test_form_validation.py ← TC-SE-13…15: validare formular
├── playwright.config.js          ← configurare globala Playwright
├── requirements.txt              ← dependente Python
├── package.json                  ← scripturi npm
└── raport/
    ├── DOCUMENTATIE_TEHNICA.md   ← acest fisier
    └── COMPARATIE_REZULTATE.md   ← grafice si date masurate
```

---

## 9. Cum se instaleaza si ruleaza

### Setup Playwright

```bash
# Din radacina proiectului
npm install                   # instaleaza @playwright/test
npx playwright install        # descarca Chromium, Firefox, WebKit

# Rulare
npm run test:playwright        # toate testele, toate browserele
npm run test:playwright:auth   # doar autentificare
```

### Setup Selenium

```bash
# Din radacina proiectului
pip install -r requirements.txt   # selenium, pytest, webdriver-manager, pytest-html

# Rulare
npm run test:selenium              # toate testele
npm run test:selenium:auth         # doar TC-SE-01…06
```

### Cerinta obligatorie

Inainte de rulare, trebuie sa pornim aplicatia pe `http://localhost:8081`.
Fara backend si frontend activ, testele noastre vor esua cu `ConnectionRefusedError`.

---

## 10. Glosar

| Termen | Definitie |
|--------|-----------|
| SUT | Subject Under Test — aplicatia testata (WASAphoto) |
| E2E | End-to-End — teste care acopera intregul stack aplicatie |
| Headless | Browser fara interfata grafica vizibila |
| Fixture | Functie pytest care pregateste si curata resursele pentru teste |
| Locator | Selector folosit pentru a gasi un element HTML in pagina |
| WebDriver | Protocol + API pentru controlul browserelor |
| CDP | Chrome DevTools Protocol — protocol folosit de Playwright |
| Auto-waiting | Mecanismul Playwright de asteptare automata a actiunilor |
| BVA | Boundary Value Analysis — tehnica de testare la granitele domeniului |
