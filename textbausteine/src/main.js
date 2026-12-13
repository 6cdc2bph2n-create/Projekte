const { app, BrowserWindow, ipcMain, clipboard, dialog, globalShortcut, Menu, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { Store } = require('./store');
const ocr = require('./ocr');

const HOTKEY = 'CommandOrControl+Shift+Space';
const dataDir = process.env.TEXTBAUSTEINE_DATA || app.getPath('userData');
const store = new Store(dataDir);
let win = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  win.webContents.send('window:shown');
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 760,
    minHeight: 480,
    title: 'Textbausteine',
    backgroundColor: '#ece3d2',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([
    { role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' },
  ]) : null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // Strg+Umschalt+I öffnet die Entwicklerwerkzeuge (kein Menü unter Windows/Linux).
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.control && input.shift && input.key.toLowerCase() === 'i') {
      win.webContents.toggleDevTools();
    }
  });
  win.on('closed', () => { win = null; });
}

ipcMain.handle('store:load', () => store.load());
ipcMain.handle('store:save', (_e, data) => { store.save(data); return true; });
ipcMain.handle('store:path', () => store.file);
ipcMain.handle('clipboard:write', (_e, text) => { clipboard.writeText(String(text)); return true; });
ipcMain.handle('clipboard:image', () => {
  const img = clipboard.readImage();
  return img.isEmpty() ? null : img.toDataURL();
});
ipcMain.handle('window:hide', () => { if (win) win.minimize(); });
ipcMain.handle('hotkey:get', () => (globalShortcut.isRegistered(HOTKEY) ? HOTKEY : null));

ipcMain.handle('dialog:images', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Bilder mit Text auswählen',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Bilder', extensions: ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif'] }],
  });
  if (res.canceled) return [];
  return res.filePaths.map(readImage);
});
ipcMain.handle('file:image', (_e, p) => readImage(p));

function readImage(p) {
  const ext = path.extname(p).slice(1).toLowerCase();
  const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', bmp: 'image/bmp', gif: 'image/gif' }[ext];
  if (!mime) throw new Error(`Kein unterstütztes Bildformat: ${path.basename(p)}`);
  return { name: path.basename(p), dataUrl: `data:${mime};base64,${fs.readFileSync(p).toString('base64')}` };
}

ipcMain.handle('ocr:recognize', async (e, dataUrl) => {
  const buf = Buffer.from(String(dataUrl).split(',')[1] || '', 'base64');
  return ocr.recognize(buf, dataDir, (m) => {
    if (!e.sender.isDestroyed()) e.sender.send('ocr:progress', { status: m.status, progress: m.progress });
  });
});

ipcMain.handle('data:export', async (_e, data) => {
  const stamp = new Date().toISOString().slice(0, 10);
  const res = await dialog.showSaveDialog(win, {
    title: 'Bausteine exportieren',
    defaultPath: `textbausteine-${stamp}.json`,
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (res.canceled || !res.filePath) return null;
  fs.writeFileSync(res.filePath, JSON.stringify(data, null, 2), 'utf8');
  return res.filePath;
});

ipcMain.handle('data:import', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Bausteine importieren',
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (res.canceled || !res.filePaths.length) return null;
  const data = JSON.parse(fs.readFileSync(res.filePaths[0], 'utf8'));
  if (!Array.isArray(data.entries)) throw new Error('Die Datei enthält keine Textbausteine.');
  return data;
});

app.on('second-instance', showWindow);

app.whenReady().then(() => {
  createWindow();
  try {
    globalShortcut.register(HOTKEY, () => {
      if (win && win.isVisible() && win.isFocused()) win.minimize();
      else showWindow();
    });
  } catch { /* Tastenkürzel belegt – App funktioniert trotzdem */ }
  app.on('activate', () => { if (!win) createWindow(); else showWindow(); });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  ocr.shutdown();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
