# test_form_validation.py — Selenium WebDriver tests for the login form's input constraints.
#
# SCOPE: Verifica regulile de validare ale campului de username din pagina de login,
# testate la nivel de browser (nu unit tests de logica):
#   - textul normal alfanumeric este acceptat
#   - butonul ramane disabled sub minimul de 3 caractere
#   - atributul HTML maxlength blocheaza input-ul la 16 caractere
#
# TEHNICA DE TESTARE: Boundary Value Analysis (Analiza valorilor la frontiera)
#   Testele acopera punctele critice ale intervalului de validare [3, 16]:
#     - Sub minimul valid: 2 caractere → dezactivat
#     - Peste maximul valid: 20 caractere → trunchiat la 16 de browser
#   Aceasta este una dintre cele mai eficiente tehnici de testare black-box.
#
# DIFERENTE FATA DE PLAYWRIGHT:
#   Selenium foloseste .get_attribute("value") pentru a citi valoarea unui input,
#   fata de page.inputValue() in Playwright.
#   send_keys() simuleaza tastare reala caracter cu caracter — mai lent decat fill().
#
# CAZURI DE TEST:
#   TC-SE-13: inputul accepta un sir alfanumeric normal
#   TC-SE-14: butonul ramane dezactivat cu mai putin de 3 caractere
#   TC-SE-15: atributul maxlength limiteaza inputul la 16 caractere
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL  = "http://localhost:8081"
INPUT_CSS = 'input[placeholder="Your name"]'
BTN_CSS   = "button.btn-dark"


def get_input(driver, timeout=5):
    """
    Asteapta si returneaza campul de input al username-ului.

    Folosit in toate testele din aceasta clasa pentru a obtine elementul input
    dupa ce pagina Vue s-a hidratat complet.
    """
    return WebDriverWait(driver, timeout).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, INPUT_CSS))
    )


def get_button(driver, timeout=5):
    """
    Asteapta si returneaza butonul Register/Login.

    Folosim presence (nu visibility) pentru ca butonul poate exista in DOM
    dar sa fie dezactivat (disabled) — vrem referinta lui indiferent de stare.
    """
    return WebDriverWait(driver, timeout).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, BTN_CSS))
    )


class TestFormValidation:

    def test_TC_SE_13_input_accepta_text_normal(self, driver):
        """
        TC-SE-13 — Inputul accepta text alfanumeric normal.

        Introduce "TestUser123" (11 caractere, litere mari+mici+cifre).
        Verifica ca valoarea campului este exact textul introdus — fara filtrare sau transformare.

        Acesta este un test de tip "sanity check" — daca inputul filtreaza caractere
        fara sa anunte utilizatorul, este un bug de UX.
        """
        driver.get(BASE_URL)
        inp = get_input(driver)
        inp.clear()
        inp.send_keys("TestUser123")
        # get_attribute("value") citeste valoarea actuala din DOM — nu ce e afisat vizual
        assert inp.get_attribute("value") == "TestUser123"

    def test_TC_SE_14_buton_dezactivat_sub_3_caractere(self, driver):
        """
        TC-SE-14 — Buton disabled cu mai putin de 3 caractere (Boundary Value Analysis).

        Introduce exact 2 caractere ("ab") — un caracter sub minimul valid.
        Vue binding-ul `:disabled="username.length < 3"` trebuie sa lase butonul dezactivat.

        Acesta este un test de granita (boundary): verificam comportamentul
        la N-1 fata de pragul inferior (3-1=2).
        """
        driver.get(BASE_URL)
        inp = get_input(driver)
        inp.clear()
        inp.send_keys("ab")  # 2 caractere — exact sub limita minima de 3
        btn = get_button(driver)
        assert not btn.is_enabled()  # butonul trebuie sa ramana dezactivat

    def test_TC_SE_15_maxlength_limitat_la_16_caractere(self, driver):
        """
        TC-SE-15 — Atribut HTML maxlength: blocheaza input > 16 caractere.

        Incearca sa introduca 20 de caractere in campul cu maxlength="16".
        Browserul Chrome trunchiaza automat la 16 caractere — nu se poate introduce mai mult.

        Aceasta este validare la nivel HTML (nu JavaScript) — testam ca atributul
        maxlength este prezent si respectat de browser. Daca lipseste, utilizatorul
        ar putea trimite username-uri prea lungi care ar fi respinse de backend cu 400.
        """
        driver.get(BASE_URL)
        inp = get_input(driver)
        inp.clear()
        inp.send_keys("a" * 20)  # 20 caractere — cu 4 peste limita de 16
        value = inp.get_attribute("value")
        # Browserul trebuie sa fi oprit inputul la 16 caractere
        assert len(value) <= 16, f"Valoarea are {len(value)} caractere, depasind limita de 16"
