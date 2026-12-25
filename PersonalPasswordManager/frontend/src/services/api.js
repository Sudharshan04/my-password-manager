// Talks to the Electron backend through the bridge defined in electron/preload.js
export const generatePassword = (options) => window.api.generatePassword(options);
export const storePassword = (options) => window.api.storePassword(options);
export const getAllEntries = () => window.api.getAllEntries();
export const deleteEntry = (id) => window.api.deleteEntry(id);
