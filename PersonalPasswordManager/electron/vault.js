const fs = require('fs');
const path = require('path');

// Use a local JSON file for password storage (macOS-style keychain alternative)
// Stored inside the project's vault folder
const VAULT_PATH = path.join(__dirname, '..', 'vault', 'vault.json');

function ensureVaultDir() {
  // vault.json is in the same directory as this script
}

function loadVault() {
  try {
    if (!fs.existsSync(VAULT_PATH)) {
      return { entries: [] };
    }
    const data = fs.readFileSync(VAULT_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error loading vault:', error);
    return { entries: [] };
  }
}

function saveVault(vault) {
  try {
    fs.writeFileSync(VAULT_PATH, JSON.stringify(vault, null, 2));
    return true;
  } catch (error) {
    console.error('Error saving vault:', error);
    return false;
  }
}

function addEntry(data) {
  const vault = loadVault();
  const entry = {
    id: Date.now().toString(),
    password: data.password,
    title: data.title || 'Untitled',
    createdAt: new Date().toISOString(),
  };
  vault.entries.push(entry);
  saveVault(vault);
  return entry;
}

function getEntry(id) {
  const vault = loadVault();
  return vault.entries.find(entry => entry.id === id) || null;
}

function getAllEntries() {
  const vault = loadVault();
  return vault.entries;
}

function deleteEntry(id) {
  const vault = loadVault();
  const index = vault.entries.findIndex(entry => entry.id === id);
  if (index !== -1) {
    vault.entries.splice(index, 1);
    saveVault(vault);
    return true;
  }
  return false;
}

module.exports = { addEntry, getEntry, getAllEntries, deleteEntry };