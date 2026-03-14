const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
const configPath = path.join(process.cwd(), 'config.json');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 500,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

// IPC: Save config from renderer
ipcMain.on('save-config', (event, newConfig) => {
  try {
    fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2), 'utf8');
    event.reply('save-success', 'Config saved successfully!');
  } catch (err) {
    event.reply('save-error', err.message);
  }
});

// IPC: Load config
ipcMain.handle('load-config', () => {
  try {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    return config;
  } catch (err) {
    return {};
  }
});