const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');

const FRONTEND_URL = 'http://localhost:5173';
const BROWSER = 'firefox';
const HEADLESS = false;
const VALID_EMAIL = 'admin@ifrs.edu.br';
const VALID_PASSWORD = '123456';
const DELAY_MS = 1000;

/**
 * Aguarda um tempo opcional (útil para acompanhar visualmente com HEADLESS=false)
 * @returns {Promise<void>}
 */
function pause() {
  if (!DELAY_MS) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS));
}

/**
 * Cria instância do WebDriver configurada para Firefox (padrão) ou Chrome
 * @returns {Promise<import('selenium-webdriver').WebDriver>}
 */
async function buildDriver() {
  if (BROWSER === 'chrome') {
    const options = new chrome.Options();
    if (HEADLESS) {
      options.addArguments('--headless=new', '--no-sandbox', '--disable-dev-shm-usage');
    }
    return new Builder().forBrowser('chrome').setChromeOptions(options).build();
  }

  const options = new firefox.Options();
  if (HEADLESS) {
    options.addArguments('-headless');
  }

  const builder = new Builder().forBrowser('firefox').setFirefoxOptions(options);
  const localGeckoDriver = path.resolve(__dirname, '../../../node_modules/.bin/geckodriver');
  if (fs.existsSync(localGeckoDriver)) {
    builder.setFirefoxService(new firefox.ServiceBuilder(localGeckoDriver));
  }

  return builder.build();
}

describe('Fluxo de Login (Teste E2E com Selenium)', () => {
  let driver;

  jest.setTimeout(30000);

  beforeAll(async () => {
    driver = await buildDriver();
  });

  afterAll(async () => {
    if (driver) {
      await driver.quit();
    }
  });

  it('deve exibir mensagem de erro ao tentar login com credenciais inválidas', async () => {
    await driver.get(`${FRONTEND_URL}/login`);

    const emailInput = await driver.wait(
      until.elementLocated(By.css('input[name="email"]')),
      10000,
    );
    const passwordInput = await driver.findElement(By.css('input[name="password"]'));
    const submitButton = await driver.findElement(By.css('button[type="submit"]'));

    await emailInput.clear();
    await emailInput.sendKeys('invalido@ifrs.edu.br');
    await pause();
    await passwordInput.clear();
    await passwordInput.sendKeys('senhaerrada');
    await pause();
    await submitButton.click();

    const alert = await driver.wait(until.elementLocated(By.css('p.alert')), 10000);
    const alertText = await alert.getText();
    const currentUrl = await driver.getCurrentUrl();
    await pause();

    expect(alertText).toContain('Credenciais inválidas');
    expect(currentUrl).toContain('/login');
  });

  it('deve autenticar usuário válido e redirecionar para /dashboard', async () => {
    await driver.get(`${FRONTEND_URL}/login`);

    const emailInput = await driver.wait(
      until.elementLocated(By.css('input[name="email"]')),
      10000,
    );
    const passwordInput = await driver.findElement(By.css('input[name="password"]'));
    const submitButton = await driver.findElement(By.css('button[type="submit"]'));

    await emailInput.clear();
    await emailInput.sendKeys(VALID_EMAIL);
    await pause();
    await passwordInput.clear();
    await passwordInput.sendKeys(VALID_PASSWORD);
    await pause();
    await submitButton.click();

    await driver.wait(until.urlContains('/dashboard'), 10000);
    const heading = await driver.wait(until.elementLocated(By.css('h1')), 10000);
    const headingText = await heading.getText();
    await pause();

    expect(headingText).toBe('Dashboard');
  });
});
