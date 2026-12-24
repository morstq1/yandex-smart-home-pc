'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('yandexHome', {
  bootstrap: () => ipcRenderer.invoke('app:bootstrap'),
  saveSettings: (patch) => ipcRenderer.invoke('settings:save', patch),
  login: () => ipcRenderer.invoke('auth:login'),
  logout: () => ipcRenderer.invoke('auth:logout'),
  loadHome: () => ipcRenderer.invoke('home:load'),
  loadDevice: (id) => ipcRenderer.invoke('home:device', id),
  loadGroup: (id) => ipcRenderer.invoke('home:group', id),
  deviceAction: (id, action) => ipcRenderer.invoke('home:device-action', id, action),
  groupAction: (id, action) => ipcRenderer.invoke('home:group-action', id, action),
  runScenario: (id) => ipcRenderer.invoke('home:scenario', id),
  deleteDevice: (id) => ipcRenderer.invoke('home:delete-device', id),
  openExternal: (url) => ipcRenderer.invoke('shell:open', url),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  quit: () => ipcRenderer.invoke('window:quit'),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  onUpdateProgress: (callback) => ipcRenderer.on('update:progress', (_event, state) => callback(state)),
  onRefreshRequest: (callback) => ipcRenderer.on('home:refresh-request', callback),
  onWindowState: (callback) => ipcRenderer.on('window:state', (_event, state) => callback(state)),
});
