const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  generatePassword: (options) => ipcRenderer.invoke("generator:password", options),
  storePassword: (options) => ipcRenderer.invoke("vault:add", options),
  getAllEntries: () => ipcRenderer.invoke("vault:getAll"),
  deleteEntry: (id) => ipcRenderer.invoke("vault:deleteEntry", id),
});
