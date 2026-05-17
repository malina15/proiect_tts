# conftest.py — pytest fixtures shared across all Selenium test files.
#
# build_driver() creates a headless Chrome instance using webdriver-manager
# (auto-downloads the matching ChromeDriver binary).
#
# Fixtures:
#   driver     — function-scoped WebDriver; quits automatically after each test
#   base_url   — the URL of the running frontend (default: http://localhost:8081)
import os
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager

BASE_URL = "http://localhost:8081"  # must match the Vite dev server (or nginx) port


def _chromedriver_path():
    # webdriver-manager bug: .install() returneaza primul fisier din director
    # (THIRD_PARTY_NOTICES.chromedriver) in loc de binarul 'chromedriver'.
    # Rezolvare: gasim directorul, construim calea corecta si setam bit-ul de executie.
    raw = ChromeDriverManager().install()
    directory = os.path.dirname(raw)
    binary = os.path.join(directory, "chromedriver")
    if os.path.isfile(binary):
        os.chmod(binary, 0o755)
        return binary
    return raw  # fallback daca structura directorului se schimba


def build_driver(window_size="1280,720"):
    """Return a headless Chrome WebDriver configured for CI environments."""
    options = Options()
    options.add_argument("--headless")               # no visible browser window
    options.add_argument("--no-sandbox")             # required in Docker / CI
    options.add_argument("--disable-dev-shm-usage")  # avoids /dev/shm exhaustion in containers
    options.add_argument(f"--window-size={window_size}")
    service = Service(_chromedriver_path())
    driver = webdriver.Chrome(service=service, options=options)
    driver.implicitly_wait(5)  # implicit wait: retry element lookups for up to 5 s
    return driver


@pytest.fixture(scope="function")
def driver():
    """Provide a fresh WebDriver for each test and quit it afterwards."""
    d = build_driver()
    yield d
    d.quit()


@pytest.fixture
def base_url():
    """Return the base URL for the app under test."""
    return BASE_URL
