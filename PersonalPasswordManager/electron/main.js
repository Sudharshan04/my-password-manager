const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { generatePassword } = require("./generator");
const { addEntry, getAllEntries, deleteEntry } = require("./vault");

const isDev = process.argv.includes("--dev");

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 750,
    title: "Personal Password Manager",
    titleBarStyle: 'hiddenInset', // Gives that macOS integrated look
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) win.loadURL("http://localhost:3000");
  else win.loadFile(path.join(__dirname, "..", "frontend", "build", "index.html"));
}

ipcMain.handle("generator:password", (_event, options) => generatePassword(options));
ipcMain.handle("vault:add", (_event, password) => addEntry(password));
ipcMain.handle("vault:getAll", () => getAllEntries());
ipcMain.handle("vault:delete", (_event, id) => deleteEntry(id));
ipcMain.handle("vault:deleteEntry", (_event, id) => deleteEntry(id));

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
