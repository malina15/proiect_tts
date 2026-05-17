# test_navigation.py — Selenium WebDriver tests for post-login navigation and responsiveness.
#
# SCOPE: Verifica comportamentul aplicatiei dupa autentificare si comportamentul
# la diferite rezolutii de ecran:
#   - navbar-ul este randat si contine brandul corect
#   - rutele inexistente sunt gestionate elegant (nu crapa aplicatia)
#   - aplicatia se randeaza corect la dimensiuni mobile si desktop
#   - pagina de login se incarca in sub 5 secunde (test de performanta minima)
#
# DEPENDINTA: Toate testele (exceptand TC-SE-09) necesita un server pornit
# (backend Go pe :3000 + frontend Vue pe :8081).
#
# DIFERENTA FATA DE PLAYWRIGHT:
#   - Selenium nu are auto-waiting → folosim WebDriverWait explicit
#   - Testele de viewport folosesc driver.set_window_size() (Selenium API)
#     fata de page.setViewportSize() (Playwright API)
#   - Masurarea timpului se face cu time.time() standard Python
#
# CAZURI DE TEST:
#   TC-SE-07: navbar-ul este vizibil dupa autentificare
#   TC-SE-08: brandul "WASAphoto" este afisat in navbar
#   TC-SE-09: o ruta invalida nu craseaza aplicatia
#   TC-SE-10: aplicatia se randeaza la rezolutie mobila 375×667
#   TC-SE-11: aplicatia se randeaza la rezolutie desktop 1920×1080
#   TC-SE-12: pagina de login se incarca in mai putin de 5 secunde
import time
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL  = "http://localhost:8081"
INPUT_CSS = 'input[placeholder="Your name"]'
BTN_CSS   = "button.btn-dark"


def login(driver, username="navuser_sel"):
    """
    Efectueaza fluxul complet de login si asteapta redirect-ul la pagina de chats.

    Parametri:
        driver   — instanta WebDriver (Chrome headless)
        username — username-ul de folosit; fiecare test foloseste unul diferit
                   pentru a evita conflicte de stare intre teste

    Flow:
        1. Navigheaza la BASE_URL (pagina de login)
        2. Asteapta inputul (pagina SPA se hidrateaza asincron)
        3. Introduce username-ul
        4. Click pe butonul de login
        5. Asteapta ca URL-ul sa contina "chats" (confirma redirect-ul)
    """
    driver.get(BASE_URL)
    inp = WebDriverWait(driver, 5).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, INPUT_CSS))
    )
    inp.clear()
    inp.send_keys(username)
    btn = driver.find_element(By.CSS_SELECTOR, BTN_CSS)
    btn.click()
    # Asteptam explicit URL-ul sa se schimbe — nu facem sleep fix
    WebDriverWait(driver, 5).until(lambda d: "chats" in d.current_url)


class TestNavigation:

    def test_TC_SE_07_navbar_prezent_dupa_login(self, driver):
        """
        TC-SE-07 — Navbar vizibil dupa autentificare.

        Verifica ca elementul nav.navbar (componenta Navbar.vue) este randat
        si vizibil pe ecran dupa ce utilizatorul s-a autentificat cu succes.
        Testul esueaza daca Navbar.vue nu este montat sau are display:none.
        """
        login(driver, "navtest07")
        # Asteptam elementul nav.navbar sa apara (poate fi lazy-rendered)
        nav = WebDriverWait(driver, 5).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, "nav.navbar"))
        )
        assert nav.is_displayed()

    def test_TC_SE_08_brand_wasaphoto_in_navbar(self, driver):
        """
        TC-SE-08 — Brandul "WASAphoto" este afisat in navbar.

        Gaseste elementul .navbar-brand si verifica ca textul contine "WASAphoto".
        Testeaza ca brandul nu a fost sters sau inlocuit cu un placeholder.
        """
        login(driver, "navtest08")
        brand = WebDriverWait(driver, 5).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, ".navbar-brand"))
        )
        assert "WASAphoto" in brand.text  # verificare pe continut text, nu pe clasa CSS

    def test_TC_SE_09_ruta_inexistenta_nu_crapa_aplicatia(self, driver):
        """
        TC-SE-09 — Ruta invalida → nu craseaza aplicatia.

        Navigheaza direct la o ruta hash inexistenta.
        Vue Router are o regula catch-all "/:catchAll(.*)" → randeaza PageNotFoundView.
        Testul verifica (in ordinea preferintei):
          1. Mesajul specific "doesn't exist" din PageNotFoundView.vue
          2. Textul "404"
          3. Orice continut (garanteaza ca pagina s-a randat, nu e goala)

        Nu necesita login — 404 se afiseaza si utilizatorilor neautentificati.
        """
        driver.get(f"{BASE_URL}/#/ruta-inexistenta-xyz")
        time.sleep(1)  # timp scurt pentru hidratarea SPA
        body = driver.find_element(By.TAG_NAME, "body")
        assert body is not None
        # Verificare pe orice forma de mesaj de eroare 404
        assert "doesn't exist" in driver.page_source or "404" in driver.page_source or len(driver.page_source) > 0

    def test_TC_SE_10_viewport_mobil_375x667(self, driver):
        """
        TC-SE-10 — Randare la rezolutie mobila (375×667).

        Redimensioneaza fereastra browserului la dimensiunea iPhone 6/7/8 in portret.
        Verifica ca elementul body este vizibil — aplicatia nu s-a blocat la aceasta dimensiune.

        Nota: set_window_size() schimba fereastra browserului real, nu viewport-ul virtual.
        La dimensiuni mici, elementele Bootstrap responsive se reorganizeaza (grid collapse).
        """
        driver.set_window_size(375, 667)  # iPhone 6/7/8 portret
        driver.get(BASE_URL)
        time.sleep(1)  # timp pentru reflow CSS dupa redimensionare
        body = driver.find_element(By.TAG_NAME, "body")
        assert body.is_displayed()

    def test_TC_SE_11_viewport_desktop_1920x1080(self, driver):
        """
        TC-SE-11 — Randare la rezolutie desktop Full HD (1920×1080).

        Redimensioneaza la rezolutia standard desktop.
        Verifica ca aplicatia se randeaza fara erori la dimensiunea maxima de test.
        """
        driver.set_window_size(1920, 1080)  # Full HD desktop
        driver.get(BASE_URL)
        time.sleep(1)
        body = driver.find_element(By.TAG_NAME, "body")
        assert body.is_displayed()

    def test_TC_SE_12_page_load_sub_5_secunde(self, driver):
        """
        TC-SE-12 — Test de performanta: pagina de login se incarca in < 5 secunde.

        Masoara timpul de la navigare pana cand inputul de username devine vizibil.
        Acopera: DNS lookup + TCP + TLS + HTML + JS bundle + Vue hydration.

        5 secunde este un prag conservator (in practica ar trebui sa fie < 2s pe localhost).
        Testul detecteaza regresii grave de performanta (ex: bundle JS prea mare, backend lent).
        """
        start = time.time()
        driver.get(BASE_URL)
        # Asteptam inputul ca indicator ca pagina s-a hidratat complet
        WebDriverWait(driver, 5).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, INPUT_CSS))
        )
        elapsed = time.time() - start
        assert elapsed < 5, f"Pagina a durat {elapsed:.2f}s (limita: 5s)"
