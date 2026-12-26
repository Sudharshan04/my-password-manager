// Talks to the Electron backend through the bridge defined in electron/preload.js
export const generatePassword = (options) => window.api.generatePassword(options);
export const createDatabase = (data) => window.api.createDatabase(data);
export const unlockDatabase = (dbId, password) => window.api.unlockDatabase(dbId, password);
export const listDatabases = () => window.api.listDatabases();
export const addEntry = (dbId, entry) => window.api.addEntry(dbId, entry);
export const deleteEntry = (dbId, entryId) => window.api.deleteEntry(dbId, entryId);
export const deleteDatabase = (dbId, password) => window.api.deleteDatabase(dbId, password);
