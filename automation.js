const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const { app } = require('electron');

const configPath = path.join(app.getPath('userData'), 'config.json');

// Ensure config exists in user data directory
if (!fs.existsSync(configPath)) {
  const defaultConfigPath = path.join(app.getAppPath(), 'config.json');
  if (fs.existsSync(defaultConfigPath)) {
    fs.copyFileSync(defaultConfigPath, configPath);
  }
}

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (err) {
    console.error('Failed to load config:', err);
    return {};
  }
}

let browser;
let page;

async function startMonitoring() {
  const config = loadConfig();

  try {
    // Launch browser
    browser = await puppeteer.launch({ headless: config.headless });
    page = await browser.newPage();

    // Navigate to target URL
    await page.goto(config.url, { waitUntil: 'networkidle2' });
    console.log(`Monitoring started on ${config.url}...`);

    // Start recursive monitoring
    await monitorPage();
  } catch (err) {
    console.error('Failed to start monitoring:', err);
    if (browser) await browser.close();
  }
}

async function monitorPage() {
  const config = loadConfig();

  // If the configured URL changed, navigate there before checking conditions.
  if (page.url() !== config.url) {
    await page.goto(config.url, { waitUntil: 'networkidle2' });
  }

  try {
    const conditionMet = await page.evaluate((selector, text) => {
    const el = document.querySelector(selector);
    if (!el) return false;
    // For normal elements, check innerText; for input/buttons, check value
    const elText = el.innerText || el.value || '';
    // Check if element is visible
    const style = window.getComputedStyle(el);
    return elText.includes(text) && style.display !== 'none' && style.visibility !== 'hidden' && !el.disabled;
    }, config.triggerSelector, config.triggerText);


    if (conditionMet) {
      const buttonExists = await page.$(config.buttonSelector);
      if (buttonExists) {
        console.log(`Condition met! Clicking ${config.buttonSelector}`);
        const currentUrl = page.url();
        await page.click(config.buttonSelector);
        // Wait for potential redirect
        await new Promise(resolve => setTimeout(resolve, 2000));
        if (page.url() !== currentUrl) {
          // Redirected, go back to product page
          await page.goto(config.url, { waitUntil: 'networkidle2' });
        }
      } else {
        console.warn(`Button not found: ${config.buttonSelector}`);
      }
    }
  } catch (err) {
    console.error('Error checking condition:', err);
  } finally {
    // Schedule next check
    setTimeout(monitorPage, config.checkInterval);
  }
}

// Graceful shutdown
app.on('before-quit', async () => {
  if (browser) {
    console.log('Closing browser...');
    await browser.close();
  }
});

module.exports = startMonitoring;