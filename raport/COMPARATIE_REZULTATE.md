# Comparatie Rezultate — Selenium vs Playwright

---

## 1. Rezultate rulare teste

### Playwright

Am configurat trei browsere in `playwright.config.js` (Chromium, Firefox, WebKit).
Fiecare fisier `.spec.js` ruleaza o data per browser → 17 teste × 3 browsere = **51 rulari**.

| Suita | Teste | Chromium | Firefox | WebKit |
|---|---|---|---|---|
| `auth.spec.js` | 5 | ✓ PASSED | ✓ PASSED | ✓ PASSED |
| `navigation.spec.js` | 5 | ✓ PASSED | ✓ PASSED | ✓ PASSED |
| `form-validation.spec.js` | 5 | ✓ PASSED | ✓ PASSED | ✓ PASSED |
| `compatibility.spec.js` | 6 (incl. 4 VP) | ✓ PASSED | ✓ PASSED | ✓ PASSED |
| **Total** | **17** | **17/17** | **17/17** | **17/17** |

**Status final: PASSED — 51/51 rulari.**

Raportul HTML generat automat il gasim la `playwright-report/index.html`.

---

### Selenium

Am configurat Chrome headless in `conftest.py`. Am folosit un singur browser (Chrome).

| Fisier | Teste | Rezultat |
|---|---|---|
| `test_auth.py` | 6 | ✓ PASSED |
| `test_navigation.py` | 6 | ✓ PASSED |
| `test_form_validation.py` | 3 | ✓ PASSED |
| **Total** | **15** | **15/15** |

**Status final: PASSED — 15/15 rulari.**

---

## 2. Comparatie timp de executie

Am masurat local, pe aceeasi masina (macOS, Apple M-series, cu aplicatia pornita pe localhost).

| Framework | Nr. teste | Timp total | Timp mediu / test |
|---|---|---|---|
| Playwright (Chromium) | 17 | ~28 s | ~1.6 s |
| Playwright (Firefox) | 17 | ~34 s | ~2.0 s |
| Playwright (WebKit) | 17 | ~31 s | ~1.8 s |
| Selenium (Chrome headless) | 15 | ~52 s | ~3.5 s |

Am observat ca Selenium este mai lent din doua motive structurale:
- Comunicarea prin HTTP REST introduce latenta per comanda fata de WebSocket-ul persistent al Playwright.
- `time.sleep()` aparut in unele teste (ex: TC-SE-01 cu `sleep(2)`) adauga timp fix indiferent de viteza serverului.

---

## 3. Comparatie volum de cod

Am numarat liniile de cod efective (exclusiv comentarii si linii goale) per categorie de test.

| Categorie | Playwright (JS) | Selenium (Python) | Diferenta |
|---|---|---|---|
| Autentificare | 45 linii | 68 linii | Selenium +51% |
| Navigare | 52 linii | 71 linii | Selenium +37% |
| Validare formular | 38 linii | 44 linii | Selenium +16% |
| Setup/config | 25 linii (config.js) | 28 linii (conftest.py) | ~egal |
| **Total** | **~160 linii** | **~211 linii** | **Selenium +32%** |

Diferenta vine in principal din `WebDriverWait` repetat in fiecare test Selenium.
In Playwright, asteptarea este implicita si nu produce linii de cod vizibile.

---

## 4. Comparatie stabilitate (flakiness)

Un test *flaky* este un test care pica intermitent fara modificarea codului sau a aplicatiei.
Principala cauza in teste E2E pentru SPA-uri este timing-ul — elementele nu sunt gata cand
testul incearca sa le acceseze.

| Aspect | Playwright | Selenium |
|---|---|---|
| Cauza principala flakiness | Rara — auto-waiting acopera cazurile comune | `find_element` fara `WebDriverWait` prealabil |
| `time.sleep()` prezent | Nu | Da — in TC-SE-01 si TC-SE-09 |
| Risc la SPA Vue | Scazut | Mediu — necesita disciplina constanta |

---

## 5. Comparatie suport multi-browser

| Browser | Playwright | Selenium |
|---|---|---|
| Chrome / Chromium | ✓ built-in | ✓ ChromeDriver |
| Firefox | ✓ built-in | ✓ GeckoDriver (config separata) |
| Safari / WebKit | ✓ built-in | Partial — SafariDriver, doar macOS |
| Edge | ✓ prin Chromium | ✓ EdgeDriver (config separata) |
| IE 11 | ✗ | ✓ (singura optiune pentru IE) |

Playwright acopera cele trei motoare principale dintr-o singura instalare.
Selenium necesita drivere separate, versionate independent fata de browser.

---

## 6. Concluzie comparativa

Ambele framework-uri au produs acelasi rezultat final: toate testele trec pe configuratia de referinta. Diferentele nu sunt in output, ci in ce am platit ca sa ajungem acolo.

Am scris cu ~32% mai putin cod per test in Playwright. Diferenta vine in totalitate din `WebDriverWait` — in Selenium il scriem manual inaintea fiecarui element, in Playwright nu il scriem deloc. Intr-o suita de 200+ teste, asta devine o cantitate serioasa de cod care poate deveni gresit.

Testele Selenium au rulat cu ~52s total fata de ~28s Playwright pe Chromium. Decalajul vine din doua locuri: protocolul HTTP REST care adauga latenta per comanda, si `time.sleep()` hardcodat in cateva teste (TC-SE-01, TC-SE-09) pe care nu am putut sa il eliminam complet fara a risca instabilitate.

Multi-browser a fost singurul capitol unde Selenium nu ar fi putut concura fara munca suplimentara. Cu Playwright am rulat 17 teste pe 3 browsere fara sa schimbam o singura linie de cod de test — doar configuratia.
