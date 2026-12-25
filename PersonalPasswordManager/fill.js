// Save this inside PersonalPasswordManager/ and run:  node fill.js
// It fills the existing project (it does NOT create a new React app).
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = __dirname;

if (!fs.existsSync(path.join(root, "frontend", "package.json"))) {
  console.error("frontend/ not found. Put fill.js inside PersonalPasswordManager/ and run it there.");
  process.exit(1);
}

const write = (file, text = "") => {
  const full = path.join(root, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
};

// 1. Let the built React app load from disk inside Electron
const fePkgFile = path.join(root, "frontend/package.json");
const fePkg = JSON.parse(fs.readFileSync(fePkgFile, "utf8"));
fePkg.homepage = "./";
fs.writeFileSync(fePkgFile, JSON.stringify(fePkg, null, 2));

// 2. Frontend pages
const pages = ["Dashboard", "Vault", "Generator", "Settings"];
for (const p of pages) {
  write("frontend/src/pages/" + p + ".jsx",
"export default function " + p + "() {\n  return <h1>" + p + "</h1>;\n}\n");
}

write("frontend/src/pages/Generator.jsx",
`import { useState } from "react";
import { generatePassword } from "../services/api";

export default function Generator() {
  const [password, setPassword] = useState("");

  return (
    <div>
      <h1>Generator</h1>
      <button onClick={async () => setPassword(await generatePassword({ length: 20 }))}>
        Generate
      </button>
      <p><code>{password}</code></p>
    </div>
  );
}
`);

write("frontend/src/services/api.js",
`// Talks to the Electron backend through the bridge defined in electron/preload.js
export const generatePassword = (options) => window.api.generatePassword(options);
`);

write("frontend/src/App.js",
`import { useState } from "react";
${pages.map((p) => `import ${p} from "./pages/${p}";`).join("\n")}

const pages = { ${pages.join(", ")} };

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const Page = pages[page];

  return (
    <main>
      <nav>
        {Object.keys(pages).map((name) => (
          <button key={name} onClick={() => setPage(name)}>{name}</button>
        ))}
      </nav>
      <Page />
    </main>
  );
}
`);

fs.rmSync(path.join(root, "frontend/src/App.test.js"), { force: true });
write("frontend/src/components/.gitkeep");
write("frontend/.env", "BROWSER=none\n");

// 3. Electron backend
write("package.json", JSON.stringify({
  name: "personal-password-manager",
  version: "0.1.0",
  private: true,
  main: "electron/main.js",
  scripts: {
    dev: 'concurrently -k "npm --prefix frontend start" "wait-on tcp:127.0.0.1:3000 && electron . --dev"',
    build: "npm --prefix frontend run build",
    start: "npm run build && electron .",
  },
}, null, 2));

execSync("npm install --save-dev electron concurrently wait-on", { cwd: root, stdio: "inherit" });

write("electron/main.js",
`const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { generatePassword } = require("./generator");

const isDev = process.argv.includes("--dev");

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 750,
    title: "My Password Manager",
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

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
`);

write("electron/preload.js",
`const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  generatePassword: (options) => ipcRenderer.invoke("generator:password", options),
});
`);

write("electron/generator.js",
`const crypto = require("crypto");

function generatePassword({ length = 20, symbols = true } = {}) {
  const size = Math.min(Math.max(length, 8), 128);
  let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  if (symbols) chars += "!@#$%^&*()-_=+[]{}";

  let out = "";
  for (let i = 0; i < size; i++) out += chars[crypto.randomInt(chars.length)];
  return out;
}

module.exports = { generatePassword };
`);

write("electron/vault.js",
`const path = require("path");

const vaultPath = path.join(__dirname, "..", "vault", "Personal.kdbx");

module.exports = { vaultPath };
`);
write("electron/encryption.js", "// encryption logic\nmodule.exports = {};\n");
write("electron/entries.js", "// entry add / edit / delete logic\nmodule.exports = {};\n");

// 4. Vault placeholder (never overwrites a real vault), README, gitignore
if (!fs.existsSync(path.join(root, "vault/Personal.kdbx"))) write("vault/Personal.kdbx");
write("README.md", "# My Password Manager\n\nRun from this folder:\n\n    npm run dev\n");
write(".gitignore", "*.kdbx\nnode_modules/\n");

console.log("\nDone. Now run: npm run dev");
