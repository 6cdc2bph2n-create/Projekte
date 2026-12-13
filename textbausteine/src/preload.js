const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
  load: () => ipcRenderer.invoke('store:load'),
  save: (data) => ipcRenderer.invoke('store:save', data),
  copy: (text) => ipcRenderer.invoke('clipboard:write', text),
  readClipboardImage: () => ipcRenderer.invoke('clipboard:image'),
  pickImages: () => ipcRenderer.invoke('dialog:images'),
  readImageFile: (p) => ipcRenderer.invoke('file:image', p),
  pathForFile: (file) => webUtils.getPathForFile(file),
  ocr: (dataUrl) => ipcRenderer.invoke('ocr:recognize', dataUrl),
  onOcrProgress: (cb) => {
    const h = (_e, m) => cb(m);
    ipcRenderer.on('ocr:progress', h);
    return () => ipcRenderer.removeListener('ocr:progress', h);
  },
  exportData: (data) => ipcRenderer.invoke('data:export', data),
  importData: () => ipcRenderer.invoke('data:import'),
  dataPath: () => ipcRenderer.invoke('store:path'),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  onShown: (cb) => ipcRenderer.on('window:shown', () => cb()),
  hotkey: () => ipcRenderer.invoke('hotkey:get'),
});
