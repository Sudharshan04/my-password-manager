const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

app.setAppUserModelId("com.yourname.passwordmanager");
const { generatePassword } = require("./generator");
const {
  listDatabases,
  createDatabase,
  unlockDatabase,
  lockDatabase,
  addEntry,
  deleteEntry,
  deleteDatabase,
  resetDatabasePassword,
} = require("./vault");

const isDev = process.argv.includes("--dev");

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 750,
    title: "Personal Password Manager",
    titleBarStyle: 'hiddenInset',
    icon: path.join(__dirname, "..", "assets", "app.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) win.loadURL("http://localhost:3000");
  else win.loadFile(path.join(__dirname, "..", "frontend", "build", "index.html"));
}

// Generator
ipcMain.handle("generator:password", (_event, options) => generatePassword(options));

// Databases
ipcMain.handle("db:list", () => listDatabases());
ipcMain.handle("db:create", (_event, data) => createDatabase(data.name, data.password));
ipcMain.handle("db:unlock", (_event, data) => unlockDatabase(data.dbId, data.password));
ipcMain.handle("db:lock", (_event, data) => lockDatabase(data.dbId));
ipcMain.handle("db:delete", (_event, data) => deleteDatabase(data.dbId, data.password));
ipcMain.handle("db:reset", (_event, data) => resetDatabasePassword(data.dbId, data.newPassword));

// Entries
ipcMain.handle("entry:add", (_event, data) => addEntry(data.dbId, data.entry));
ipcMain.handle("entry:delete", (_event, data) => deleteEntry(data.dbId, data.entryId));

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
