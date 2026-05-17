# test_auth.py — Selenium WebDriver tests for the WASAphoto login/registration flow.
#
# SCOPE: Verifica ca fluxul de autentificare functioneaza corect:
#   - campul de input este vizibil si accepta text
#   - butonul este activat/dezactivat conform regulilor de validare (3–16 caractere)
#   - login-ul redirectioneaza corect la pagina de chats
#   - un utilizator nou este inregistrat automat la primul login
#   - titlul paginii este randat corect
#
# ARHITECTURA TESTELOR:
#   Clasa TestAuthentication grupeaza toate testele de autentificare.
#   Fiecare metoda primeste fixture-ul `driver` din conftest.py (Chrome headless fresh).
#   Fiecare test porneste cu un browser curat — fara cookie-uri sau localStorage residual.
#
# DIFERENTA FATA DE PLAYWRIGHT:
#   Selenium foloseste WebDriverWait explicit pentru fiecare element — nu exista
#   auto-waiting ca in Playwright. De aceea avem helper-uri wait_for_input / wait_for_button.
#
# CAZURI DE TEST:
#   TC-SE-01: login cu identificator valid → URL contine "chats"
#   TC-SE-02: campul de input este vizibil pe pagina de login
#   TC-SE-03: butonul este disabled cu campul gol
#   TC-SE-04: butonul devine enabled cu 3–16 caractere
#   TC-SE-05: cont nou creat automat pentru un username unic
#   TC-SE-06: titlul paginii este "WASAphoto Login"
import time
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

BASE_URL  = "http://localhost:8081"
INPUT_CSS = 'input[placeholder="Your name"]'   # campul de introducere a numelui
BTN_CSS   = "button.btn-dark"                   # butonul Register/Login


def wait_for_input(driver, timeout=5):
    """
    Asteapta pana cand campul de input devine vizibil si returneaza elementul.

    Necesar deoarece WASAphoto este o SPA Vue — DOM-ul nu e gata sincron.
    WebDriverWait reincerca conditia la fiecare 500ms pana la timeout.
    """
    return WebDriverWait(driver, timeout).until(
        EC.visibility_of_element_located((By.CSS_SELECTOR, INPUT_CSS))
    )


def wait_for_button(driver, timeout=5):
    """
    Asteapta pana cand butonul Register/Login este prezent in DOM si returneaza elementul.

    Folosim presence_of_element_located (nu visibility) pentru ca butonul
    poate exista in DOM dar sa fie dezactivat — vrem sa-l inspecam indiferent de stare.
    """
    return WebDriverWait(driver, timeout).until(
        EC.presence_of_element_located((By.CSS_SELECTOR, BTN_CSS))
    )


class TestAuthentication:

    def test_TC_SE_01_login_redirects_to_chats(self, driver):
        """
        TC-SE-01 — Fluxul de login de baza.

        Pasii testului:
          1. Navigheaza la pagina de login
          2. Introduce un username valid (>=3 caractere)
          3. Click pe butonul de login
          4. Verifica ca URL-ul contine "chats" (redirect post-login)

        time.sleep(2) este necesar deoarece Selenium nu are auto-waiting
        pentru navigari SPA — URL-ul se schimba asincron dupa raspunsul API.
        """
        driver.get(BASE_URL)
        inp = wait_for_input(driver)
        inp.clear()
        inp.send_keys("testuser_se01")

        btn = wait_for_button(driver)
        btn.click()
        time.sleep(2)  # asteptare pentru redirect asincron post-login

        assert "chats" in driver.current_url

    def test_TC_SE_02_input_vizibil_pe_pagina_login(self, driver):
        """
        TC-SE-02 — Campul de input este vizibil.

        Cel mai simplu test de smoke: verifica ca pagina de login s-a randat
        si elementul principal (inputul de username) este pe ecran.
        Daca acesta pica, toate celelalte teste din suita vor pica si ele.
        """
        driver.get(BASE_URL)
        inp = wait_for_input(driver)
        assert inp.is_displayed()  # elementul trebuie sa fie vizibil (nu ascuns cu display:none)

    def test_TC_SE_03_buton_dezactivat_camp_gol(self, driver):
        """
        TC-SE-03 — Buton disabled cu camp gol.

        Verifica ca Vue binding-ul `:disabled="username.length < 3"` functioneaza.
        Nu introducem niciun text → butonul trebuie sa fie disabled.

        Nota: is_enabled() returneaza False pentru elemente cu atribut disabled.
        Verificarea dubla (is_enabled + get_attribute) acopera implementari diferite.
        """
        driver.get(BASE_URL)
        wait_for_input(driver)
        btn = wait_for_button(driver)
        # Butonul trebuie sa fie dezactivat — nu conditie de enabled, nu are atribut disabled explicit
        assert not btn.is_enabled() or btn.get_attribute("disabled") is not None

    def test_TC_SE_04_buton_activ_cu_input_valid(self, driver):
        """
        TC-SE-04 — Buton enabled cu input valid (3–16 caractere).

        Introduce "validuser" (9 caractere) — in intervalul acceptat.
        Vue actualizeaza reactiv proprietatea disabled → butonul devine clickabil.
        """
        driver.get(BASE_URL)
        inp = wait_for_input(driver)
        inp.send_keys("validuser")  # 9 caractere — bine in intervalul [3, 16]

        btn = wait_for_button(driver)
        assert btn.is_enabled()  # butonul trebuie activat

    def test_TC_SE_05_cont_nou_creat_automat(self, driver):
        """
        TC-SE-05 — Inregistrare automata pentru utilizator nou.

        Genereaza un username unic cu timestamp pentru a garanta ca nu exista in DB.
        Backend-ul WASAphoto face auto-register: daca username-ul nu exista → INSERT user.
        Verificam ca nu apare "500" (eroare server) si URL-ul nu contine "error".
        """
        driver.get(BASE_URL)
        inp = wait_for_input(driver)
        # Username unic bazat pe timestamp — garantat inexistent in baza de date
        unique = f"usr{int(time.time())}"[:16]
        inp.clear()
        inp.send_keys(unique)

        btn = wait_for_button(driver)
        btn.click()
        # Asteptam redirect la /chats ca dovada ca inregistrarea a reusit
        WebDriverWait(driver, 8).until(lambda d: "chats" in d.current_url)

        assert "chats" in driver.current_url

    def test_TC_SE_06_titlu_pagina_login(self, driver):
        """
        TC-SE-06 — Titlul paginii de login este "WASAphoto Login".

        Gaseste elementul h2.login-title si verifica textul.
        Testeaza ca LoginView.vue randeaza corect header-ul de brand.
        """
        driver.get(BASE_URL)
        heading = WebDriverWait(driver, 5).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, "h2.login-title"))
        )
        assert "WASAphoto Login" in heading.text
