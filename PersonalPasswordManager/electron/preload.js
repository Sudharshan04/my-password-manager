const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  generatePassword: (options) => ipcRenderer.invoke("generator:password", options),

  // Databases
  listDatabases: () => ipcRenderer.invoke("db:list"),
  createDatabase: (name, password) => ipcRenderer.invoke("db:create", { name, password }),
  unlockDatabase: (dbId, password) => ipcRenderer.invoke("db:unlock", { dbId, password }),
  lockDatabase: (dbId) => ipcRenderer.invoke("db:lock", dbId),
  deleteDatabase: (dbId, password) => ipcRenderer.invoke("db:delete", { dbId, password }),
resetDatabasePassword: (dbId, newPassword) => ipcRenderer.invoke("db:reset", { dbId, newPassword }),

  // Entries
  addEntry: (dbId, entry) => ipcRenderer.invoke("entry:add", { dbId, entry }),
  deleteEntry: (dbId, entryId) => ipcRenderer.invoke("entry:delete", { dbId, entryId }),
});
