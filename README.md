# T6 — Testarea interfetei grafice a unei aplicatii web

**Disciplina:** Testarea Sistemelor Software  
**Tema:** T6 — Studiu comparativ Selenium vs Playwright  
**Aplicatie testata:** WASAphoto (Vue 3 + Go + SQLite)  
**Autor:** Malina Ispravnic

---

## Cuprins

1. [Descriere proiect](#1-descriere-proiect)
2. [Aplicatia testata — WASAphoto](#2-aplicatia-testata--wasaphoto)
3. [Studiu comparativ Selenium vs Playwright](#3-studiu-comparativ-selenium-vs-playwright)
4. [Motivarea alegerii Playwright](#4-motivarea-alegerii-playwright)
5. [Strategia de testare](#5-strategia-de-testare)
6. [Configuratie hardware si software](#6-configuratie-hardware-si-software)
7. [Structura proiectului](#7-structura-proiectului)
8. [Demo video](#8-demo-video)
9. [Instalare si rulare](#9-instalare-si-rulare)
10. [Cazuri de testare](#10-cazuri-de-testare)
11. [Referinte](#11-referinte)

---

## 1. Descriere proiect

Am realizat un **studiu comparativ** intre framework-urile **Selenium 4** (Python) si **Playwright** (JavaScript), evidentiind avantajele si dezavantajele fiecaruia prin exemple concrete de cod. Pe baza analizei comparative, am ales Playwright pentru implementarea suitei complete de teste GUI ale aplicatiei **WASAphoto**.

Tipurile de teste implementate:
- **Teste de autentificare** — login, creare cont automat, stare buton
- **Teste de navigare** — navbar, profil, logout, rute invalide
- **Teste de validare formular** — constrangeri de lungime, caractere acceptate, atribute HTML
- **Teste de compatibilitate** — viewporturi multiple (desktop, tableta, mobil), browsere multiple (Chromium, Firefox, WebKit)

---

## 2. Aplicatia testata — WASAphoto

WASAphoto este o aplicatie de tip social media ce permite utilizatorilor sa posteze fotografii, sa urmareasca alti utilizatori si sa schimbe mesaje.

**Stack tehnologic:**
- Frontend: Vue 3 (Vite, Vue Router cu hash history)
- Backend: Go (framework Gin)
- Baza de date: SQLite
- Deployment: Docker Compose

**Endpoints relevante pentru testare:**
| Ruta (hash) | Componenta | Descriere |
|---|---|---|
| `/#/login` | LoginView.vue | Autentificare / inregistrare |
| `/#/chats` | ChatsView.vue | Lista conversatii (pagina principala post-login) |
| `/#/home` | HomeView.vue | Feed fotografii urmariti |
| `/#/users/:id` | ProfileView.vue | Profilul unui utilizator |
| `/#/search` | SearchView.vue | Cautare utilizatori |
| `/#/*` | PageNotFoundView.vue | Pagina 404 |

**Interfata de login:**
- Input `placeholder="Your name"`, `minlength="3"`, `maxlength="16"`
- Buton "Register/Login" (dezactivat cand inputul are < 3 sau > 16 caractere)
- La login reusit: redirect automat la `/#/chats`

---

## 3. Studiu comparativ Selenium vs Playwright

### 3.1 Prezentare generala

**Selenium** este cel mai vechi si mai utilizat framework de automatizare web, lansat in 2004. Functioneaza prin protocolul WebDriver (W3C standard), care comunica cu browserul printr-un driver separat (ChromeDriver, GeckoDriver, etc.).

**Playwright** a fost lansat de Microsoft in 2020 si foloseste protocolul Chrome DevTools (CDP) sau echivalentele sale pentru Firefox si WebKit, permitand o comunicare directa, mai rapida, cu browserul.

### 3.2 Tabel comparativ detaliat

| Criteriu | Selenium 4 | Playwright |
|---|---|---|
| Lansare | 2004 | 2020 |
| Limbaje suportate | Python, Java, JS, C#, Ruby, Kotlin | JS/TS, Python, Java, C# |
| Protocol comunicare | WebDriver (W3C HTTP) | CDP / WebSocket direct |
| Browser drivers | Separat (ChromeDriver, GeckoDriver) | Bundled (`npx playwright install`) |
| Browsere suportate | Chrome, Firefox, Safari, Edge | Chromium, Firefox, WebKit, Edge |
| Auto-wait | Nu — implicit_wait / WebDriverWait manual | Da — built-in smart waits |
| Paralelism | Manual (`pytest-xdist`) | Built-in (`fullyParallel: true`) |
| Izolare contexte | Nu (sesiune globala) | Da (BrowserContext per test) |
| Rapoarte | Plugin extern (`pytest-html`) | HTML report built-in + Trace Viewer |
| Debugging | Logs, screenshots manuale | Trace Viewer, `--debug`, `page.pause()` |
| Selectori avansati | CSS, XPath, ID, Name, Tag | CSS, XPath, text, role, label, testid |
| Hash routing (Vue) | `driver.get(url + "#/path")` | `page.goto("/#/path")` — transparent |
| Maturitate | Foarte mare (20 de ani) | Medie, in crestere rapida |
| Documentatie | Extinsa, bogata in exemple | Moderna, completa, interactiva |
| Viteza de executie | Medie | Ridicata |
| Setup initial | Necesita driver + browser instalate | `npm install` + `npx playwright install` |

### 3.3 Exemple de cod comparate

#### Selectarea unui element si trimiterea unui text

**Selenium (Python):**
```python
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

driver.get("http://localhost:8081")
inp = WebDriverWait(driver, 5).until(
    EC.visibility_of_element_located((By.CSS_SELECTOR, 'input[placeholder="Your name"]'))
)
inp.clear()
inp.send_keys("testuser")
```

**Playwright (JavaScript):**
```javascript
await page.goto('/');
await page.waitForSelector('input[placeholder="Your name"]');
await page.fill('input[placeholder="Your name"]', 'testuser');
```

Diferenta cheie: in Playwright, `fill` asteapta automat ca elementul sa fie vizibil si interactiv. In Selenium trebuie sa gestionam explicit `WebDriverWait`.

---

#### Verificarea starii unui buton dezactivat

**Selenium (Python):**
```python
from selenium.webdriver.common.by import By

btn = driver.find_element(By.CSS_SELECTOR, "button.btn-dark")
assert not btn.is_enabled()
```

**Playwright (JavaScript):**
```javascript
await expect(page.locator('button.btn-dark')).toBeDisabled();
```

Cu `expect` din Playwright avem assertions reactive — reincearca automat pana la timeout, eliminand false-negatives cauzate de timing.

---

#### Asteptarea navigarii dupa un click

**Selenium (Python):**
```python
import time

btn.click()
time.sleep(2)  # asteptare rigida
assert "chats" in driver.current_url
```

**Playwright (JavaScript):**
```javascript
await page.click('button.btn-dark');
await page.waitForURL(url => url.toString().includes('chats'), { timeout: 5000 });
expect(page.url()).toContain('chats');
```

Eliminam `time.sleep` folosind `waitForURL`, care asculta evenimentul de navigare efectiv.

---

#### Test multi-browser (compatibilitate)

**Selenium (Python)** — necesita instantiere separata per browser:
```python
from selenium.webdriver import Chrome, Firefox

for DriverClass in [Chrome, Firefox]:
    driver = DriverClass()
    driver.get("http://localhost:8081")
    # test...
    driver.quit()
```

**Playwright (JavaScript)** — configurat declarativ in `playwright.config.js`:
```javascript
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
]
```
Fiecare test pe care il scriem ruleaza automat in toate browserele configurate.

---

### 3.4 Avantaje si dezavantaje

**Selenium:**
- ✅ Ecosistem matur, documentatie bogata
- ✅ Suport excelent pentru Java (ideal in enterprise)
- ✅ Standardizat W3C — compatibil cu orice driver WebDriver
- ❌ Setup complicat (driver management)
- ❌ Fara auto-wait — testele sunt fragile la timing
- ❌ Mai lent (comunicare HTTP cu driver-ul)
- ❌ Fara izolare contexte — riscul de stare reziduala intre teste

**Playwright:**
- ✅ Setup rapid si simplu
- ✅ Auto-wait integrat — teste mai stabile
- ✅ Multi-browser out-of-the-box
- ✅ Trace Viewer pentru debugging vizual
- ✅ Izolarea contextelor per test
- ❌ Relativ nou (ecosistem mai mic fata de Selenium)
- ❌ Nu suporta browser-e reale Safari (foloseste WebKit)

---

## 4. Motivarea alegerii Playwright

Am ales Playwright ca framework principal din urmatoarele motive concrete:

**Auto-wait pentru o aplicatie SPA** — WASAphoto este Vue 3 cu rendering asincron. Playwright asteapta automat ca elementele sa fie gata; in Selenium trebuia sa scriem `WebDriverWait` inaintea fiecarei interactiuni, iar o singura omisiune producea teste instabile.

**Hash routing fara ajustari** — Aplicatia foloseste `createWebHashHistory` (URL-uri de tip `/#/chats`). Am testat initial cu Selenium si a trebuit sa construim URL-urile manual cu hash. Cu Playwright navigarea cu hash functioneaza transparent, fara ajustari.

**Multi-browser dintr-o configuratie** — Rulam in Chromium, Firefox si WebKit dintr-un singur `playwright.config.js`, fara drivere separate sau cod de test diferit.

**Diagnosticare la esec fara cod extra** — La orice test care pica, avem automat screenshot, video si trace cu toata activitatea de retea. In Selenium ar fi trebuit sa scriem hook-uri separate pentru asta.

**Setup de 2 comenzi** — `npm install && npx playwright install`. Cu Selenium gestionam manual versiunile de ChromeDriver — am intampinat deja un bug in care webdriver-manager descarca fisierul gresit din director.

---

## 5. Strategia de testare

### 5.1 Tipuri de teste implementate

| Tip test | Framework | Fisiere |
|---|---|---|
| Autentificare | Playwright + Selenium | auth.spec.js, test_auth.py |
| Navigare | Playwright + Selenium | navigation.spec.js, test_navigation.py |
| Validare formular | Playwright + Selenium | form-validation.spec.js, test_form_validation.py |
| Compatibilitate browser | Playwright (config) | compatibility.spec.js + playwright.config.js |
| Compatibilitate viewport | Playwright + Selenium | compatibility.spec.js, test_navigation.py |

### 5.2 Abordare

- **Black-box testing** — testele interactioneaza exclusiv cu interfata utilizator, fara acces direct la cod sursa sau baza de date.
- **Functional** — verificam comportamentul observabil: redirecturi, stare butoane, texte vizibile.
- **Regresie** — rulam suita dupa fiecare modificare a aplicatiei pentru a detecta regresii.

### 5.3 Diagrame

Detaliile tehnice despre fiecare tehnica sunt in `raport/DOCUMENTATIE_TEHNICA.md` sectiunea 7.

---

## 6. Configuratie hardware si software

### Hardware

| Componenta | Specificatie |
|---|---|
| Procesor | Apple M-series / Intel Core i5+ |
| RAM | minim 8 GB |
| Sistem de operare | macOS 14+, Windows 10+, Ubuntu 22.04+ |

### Software

| Instrument | Versiune | Rol |
|---|---|---|
| Node.js | ≥ 18.x | Runtime Playwright |
| Python | ≥ 3.10 | Runtime Selenium |
| @playwright/test | 1.40.x | Framework test Playwright |
| Selenium | 4.15.2 | Framework test Selenium |
| pytest | 7.4.3 | Test runner Python |
| pytest-html | 4.1.1 | Rapoarte Selenium |
| webdriver-manager | 4.0.1 | Gestionare automata ChromeDriver |
| Docker Desktop | ≥ 4.x | Rulare aplicatie WASAphoto |
| Google Chrome | ≥ 120 | Browser Selenium |
| Chromium (Playwright) | bundled | Browser Playwright |

---

## 7. Structura proiectului

```
proiect_tts/
├── app/                              # Submodul — aplicatia WASAphoto
│   └── new-wasa/
│       ├── webui/                    # Frontend Vue 3
│       ├── cmd/                      # Backend Go
│       ├── service/                  # Logica business Go
│       └── docker-compose.yml
├── tests/
│   ├── playwright/
│   │   ├── auth.spec.js              # TC-PW-01 ... TC-PW-05 (autentificare)
│   │   ├── navigation.spec.js        # TC-PW-06 ... TC-PW-10 (navigare)
│   │   ├── form-validation.spec.js   # TC-PW-11 ... TC-PW-15 (validare formular)
│   │   └── compatibility.spec.js     # TC-PW-VP + TC-PW-16..17 (viewporturi)
│   └── selenium/
│       ├── conftest.py               # Fixture driver Chrome headless
│       ├── test_auth.py              # TC-SE-01 ... TC-SE-06 (autentificare)
│       ├── test_navigation.py        # TC-SE-07 ... TC-SE-12 (navigare)
│       └── test_form_validation.py   # TC-SE-13 ... TC-SE-15 (validare formular)
├── docs/
│   ├── raport_ai.md                  # Raport utilizare tool AI
│   └── presentation/                 # Prezentare (slide-uri)
├── playwright.config.js
├── package.json
├── requirements.txt
└── README.md
```

---

## 8. Demo video

**Demo aplicatie + rulare teste:** https://youtu.be/wIg6kAE22Vk

- `0:00` — Aplicatie WASAphoto: validare formular, login, navigare, logout
- `0:25` — Rulare teste Playwright: 63/63 PASSED (Chromium, Firefox, WebKit)
- `0:45` — Rulare teste Selenium: 15/15 PASSED (Chrome headless)

---

## 9. Instalare si rulare

### Prerequisit — pornirea aplicatiei WASAphoto

```bash
cd app/new-wasa
docker compose up -d --build
```

Verificare: `http://localhost:8081` trebuie sa fie accesibil.

---

### Playwright

```bash
# Instalare dependente
npm install
npx playwright install

# Rulare toate testele (Chromium + Firefox + WebKit)
npm run test:playwright

# Rulare un singur fisier
npm run test:playwright:auth
npm run test:playwright:nav
npm run test:playwright:forms
npm run test:playwright:compat

# Rulare cu browser vizibil
npm run test:playwright:headed

# Vizualizare raport HTML
npm run test:playwright:report
```

---

### Selenium

```bash
# Instalare dependente Python
pip install -r requirements.txt

# Rulare toate testele
npm run test:selenium
# sau direct:
pytest tests/selenium/ -v --html=selenium-report.html

# Rulare un singur fisier
pytest tests/selenium/test_auth.py -v
pytest tests/selenium/test_navigation.py -v
pytest tests/selenium/test_form_validation.py -v

# Vizualizare raport
open selenium-report.html
```

---

## 10. Cazuri de testare

### 9.1 Playwright (TC-PW)

#### Autentificare (`auth.spec.js`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-PW-01 | Login cu identificator valid | Fill input cu "testuser_pw01", click buton | URL contine "chats" |
| TC-PW-02 | Buton dezactivat cu camp gol | Navigheaza la `/` | Butonul "Register/Login" este disabled |
| TC-PW-03 | Buton dezactivat sub 3 caractere | Fill "ab", verifica buton | Butonul ramane disabled |
| TC-PW-04 | Buton activ cu identificator valid | Fill "validuser" | Butonul devine enabled |
| TC-PW-05 | Cont nou creat automat | Fill utilizator unic, click buton | URL nu contine "login" sau "error" |

#### Navigare (`navigation.spec.js`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-PW-06 | Navbar vizibil dupa login | Login, verifica nav | `nav.navbar` este vizibil |
| TC-PW-07 | Brand WASAphoto in navbar | Login, verifica brand | `.navbar-brand` contine "WASAphoto" |
| TC-PW-08 | Click profil → pagina utilizatorului | Login, click buton profil | URL contine "users" |
| TC-PW-09 | Ruta inexistenta → mesaj 404 | Navigheaza la `/#/xyz` | Text "doesn't exist" vizibil |
| TC-PW-10 | Logout → redirect login | Login, click logout | URL contine "login" |

#### Validare formulare (`form-validation.spec.js`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-PW-11 | Input accepta 3 caractere (minim) | Fill "abc" | Valoare = "abc", buton enabled |
| TC-PW-12 | Input accepta 16 caractere (maxim) | Fill 16x "a" | Valoare lungime 16, buton enabled |
| TC-PW-13 | Maxlength limiteaza la 16 | Fill 20x "a" | Valoare lungime ≤ 16 |
| TC-PW-14 | Input accepta underscore si cratima | Fill "user_test-01" | Valoare = "user_test-01" |
| TC-PW-15 | Titlu pagina login corect | Verifica h2 | Text "WASAphoto Login" vizibil |

#### Compatibilitate (`compatibility.spec.js`)

| ID | Descriere | Viewport | Rezultat asteptat |
|---|---|---|---|
| TC-PW-VP-Desktop-FHD | Login la 1920×1080 | 1920×1080 | Input + buton + titlu vizibile |
| TC-PW-VP-Desktop-HD | Login la 1280×720 | 1280×720 | Input + buton + titlu vizibile |
| TC-PW-VP-Tableta | Login la 768×1024 | 768×1024 | Input + buton + titlu vizibile |
| TC-PW-VP-Mobil-iPhone | Login la 375×667 | 375×667 | Input + buton + titlu vizibile |
| TC-PW-16 | Input functional la mobil | 375×667 | Valoare corecta, buton enabled |
| TC-PW-17 | Input functional la tableta | 768×1024 | Valoare corecta, buton enabled |

---

### 9.2 Selenium (TC-SE)

#### Autentificare (`test_auth.py`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-SE-01 | Login valid → redirect chats | Fill input, click buton | `current_url` contine "chats" |
| TC-SE-02 | Input vizibil pe pagina de login | Navigheaza la `/` | Input este `is_displayed()` |
| TC-SE-03 | Buton dezactivat cu camp gol | Verifica `is_enabled()` | Buton nu este enabled |
| TC-SE-04 | Buton activ cu input valid | Fill "validuser" | Buton este `is_enabled()` |
| TC-SE-05 | Cont nou creat automat | Fill utilizator unic, click | Fara "500" in sursa, fara "error" in URL |
| TC-SE-06 | Titlu pagina login | Verifica h2 | Text = "WASAphoto Login" |

#### Navigare (`test_navigation.py`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-SE-07 | Navbar prezent dupa login | Login, verifica nav | `nav.navbar` este `is_displayed()` |
| TC-SE-08 | Brand WASAphoto in navbar | Login, verifica brand | Text contine "WASAphoto" |
| TC-SE-09 | Ruta invalida nu crapa aplicatia | Navigheaza la URL inexistent | Body nu este null, fara crash 500 |
| TC-SE-10 | Viewport mobil 375×667 | Resize + navigheaza | Body este vizibil |
| TC-SE-11 | Viewport desktop 1920×1080 | Resize + navigheaza | Body este vizibil |
| TC-SE-12 | Page load sub 5 secunde | Masoara timp pana la input vizibil | `elapsed < 5s` |

#### Validare formulare (`test_form_validation.py`)

| ID | Descriere | Pasi | Rezultat asteptat |
|---|---|---|---|
| TC-SE-13 | Input accepta text alfanumeric | Fill "TestUser123" | `get_attribute("value")` == "TestUser123" |
| TC-SE-14 | Buton dezactivat sub 3 caractere | Fill "ab" | `is_enabled()` == False |
| TC-SE-15 | Maxlength previne mai mult de 16 | Fill 20x "a" | `len(value)` ≤ 16 |

---

## 11. Referinte

[1] Playwright Documentation, https://playwright.dev/docs/intro, Data ultimei accesari: aprilie 2026

[2] Selenium Documentation, https://www.selenium.dev/documentation/, Data ultimei accesari: aprilie 2026

[3] pytest Documentation, https://docs.pytest.org/, Data ultimei accesari: aprilie 2026

[4] pytest-html Documentation, https://pytest-html.readthedocs.io/, Data ultimei accesari: aprilie 2026

[5] webdriver-manager PyPI, https://pypi.org/project/webdriver-manager/, Data ultimei accesari: aprilie 2026

[6] Kolawole Mangabo, *Playwright vs Selenium: Which Is Better for Test Automation?*, https://www.browserstack.com/guide/playwright-vs-selenium, Data ultimei accesari: aprilie 2026

[7] Microsoft, *Playwright GitHub Repository*, https://github.com/microsoft/playwright, Data ultimei accesari: aprilie 2026

[8] SeleniumHQ, *Selenium GitHub Repository*, https://github.com/SeleniumHQ/selenium, Data ultimei accesari: aprilie 2026

[9] GitHub Copilot, https://github.com/features/copilot, Data ultimei accesari: aprilie 2026
