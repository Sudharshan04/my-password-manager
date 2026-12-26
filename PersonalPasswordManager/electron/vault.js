const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Where the encrypted database file lives
const VAULT_PATH = path.join(__dirname, '..', 'vault', 'vault.json');

// In-memory key for each unlocked database: dbId -> Buffer(32)
// Nothing is ever written to disk in plain text.
const sessions = new Map();

function loadStore() {
  try {
    if (!fs.existsSync(VAULT_PATH)) return { databases: [] };
    return JSON.parse(fs.readFileSync(VAULT_PATH, 'utf8'));
  } catch (err) {
    console.error('Error loading vault:', err);
    return { databases: [] };
  }
}

function saveStore(store) {
  try {
    fs.mkdirSync(path.dirname(VAULT_PATH), { recursive: true });
    fs.writeFileSync(VAULT_PATH, JSON.stringify(store, null, 2));
    return true;
  } catch (err) {
    console.error('Error saving vault:', err);
    return false;
  }
}

// ---- crypto helpers ----

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function deriveKey(password, salt) {
  return crypto.scryptSync(password, salt, 32);
}

function encryptJSON(value, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return {
    iv: iv.toString('hex'),
    tag: cipher.getAuthTag().toString('hex'),
    data: enc.toString('hex'),
  };
}

function decryptJSON(payload, key) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(payload.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(payload.tag, 'hex'));
  const dec = Buffer.concat([decipher.update(Buffer.from(payload.data, 'hex')), decipher.final()]);
  return JSON.parse(dec.toString('utf8'));
}

function verifyPassword(db, password) {
  const hash = Buffer.from(hashPassword(password, db.salt), 'hex');
  const stored = Buffer.from(db.passwordHash || '', 'hex');
  if (hash.length !== stored.length) return null;
  if (!crypto.timingSafeEqual(hash, stored)) return null;
  return deriveKey(password, db.salt);
}

// ---- database operations ----

function listDatabases() {
  const store = loadStore();
  return store.databases.map((db) => ({
    id: db.id,
    name: db.name,
    entryCount: db.entryCount || 0,
    locked: !sessions.has(db.id),
    createdAt: db.createdAt,
  }));
}

function createDatabase(name, password) {
  const store = loadStore();
  const salt = crypto.randomBytes(16).toString('hex');
  const key = deriveKey(password, salt);
  const db = {
    id: crypto.randomBytes(8).toString('hex'),
    name: (name || 'My Vault').trim(),
    salt,
    passwordHash: hashPassword(password, salt),
    entriesEncrypted: encryptJSON([], key),
    entryCount: 0,
    createdAt: new Date().toISOString(),
  };
  store.databases.push(db);
  saveStore(store);
  sessions.set(db.id, key);
  return { ok: true, id: db.id, name: db.name };
}

function unlockDatabase(id, password) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === id);
  if (!db) return { ok: false, error: 'Database not found' };

  const key = verifyPassword(db, password);
  if (!key) return { ok: false, error: 'Incorrect password' };

  try {
    const entries = decryptJSON(db.entriesEncrypted, key);
    sessions.set(id, key);
    return { ok: true, dbId: id, dbName: db.name, entries };
  } catch (err) {
    return { ok: false, error: 'Could not decrypt this database' };
  }
}

function lockDatabase(id) {
  sessions.delete(id);
  return { ok: true };
}

function addEntry(dbId, entry) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  const key = sessions.get(dbId);
  if (!db || !key) return { ok: false, error: 'Database is locked' };

  try {
    const entries = decryptJSON(db.entriesEncrypted, key);
    const record = {
      id: crypto.randomBytes(6).toString('hex'),
      account: entry.account || 'Untitled',
      username: entry.username || '',
      password: entry.password || '',
      createdAt: new Date().toISOString(),
    };
    entries.push(record);
    db.entriesEncrypted = encryptJSON(entries, key);
    db.entryCount = entries.length;
    saveStore(store);
    return { ok: true, entry: record, entries };
  } catch (err) {
    return { ok: false, error: 'Could not save entry' };
  }
}

function deleteEntry(dbId, entryId) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  const key = sessions.get(dbId);
  if (!db || !key) return { ok: false, error: 'Database is locked' };

  try {
    let entries = decryptJSON(db.entriesEncrypted, key);
    const entry = entries.find((e) => e.id === entryId);
    entries = entries.filter((e) => e.id !== entryId);

    // Move to trash instead of permanently deleting
    if (!db.trashEncrypted) db.trashEncrypted = encryptJSON([], key);
    let trash = decryptJSON(db.trashEncrypted, key);
    if (entry) trash.push({ ...entry, deletedAt: new Date().toISOString() });
    db.trashEncrypted = encryptJSON(trash, key);

    db.entriesEncrypted = encryptJSON(entries, key);
    db.entryCount = entries.length;
    saveStore(store);
    return { ok: true, entries, trash };
  } catch (err) {
    return { ok: false, error: 'Could not delete entry' };
  }
}

function getTrash(dbId) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  const key = sessions.get(dbId);
  if (!db || !key) return { ok: false, error: 'Database is locked' };

  try {
    if (!db.trashEncrypted) return { ok: true, entries: [] };
    const entries = decryptJSON(db.trashEncrypted, key);
    return { ok: true, entries };
  } catch (err) {
    return { ok: false, error: 'Could not read trash' };
  }
}

function restoreEntry(dbId, entryId) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  const key = sessions.get(dbId);
  if (!db || !key) return { ok: false, error: 'Database is locked' };

  try {
    let trash = db.trashEncrypted ? decryptJSON(db.trashEncrypted, key) : [];
    const entry = trash.find((e) => e.id === entryId);
    trash = trash.filter((e) => e.id !== entryId);

    let entries = decryptJSON(db.entriesEncrypted, key);
    if (entry) entries.push(entry);
    db.entriesEncrypted = encryptJSON(entries, key);
    db.trashEncrypted = encryptJSON(trash, key);
    db.entryCount = entries.length;
    saveStore(store);
    return { ok: true, entries, trash };
  } catch (err) {
    return { ok: false, error: 'Could not restore entry' };
  }
}

function permanentlyDeleteEntry(dbId, entryId) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  const key = sessions.get(dbId);
  if (!db || !key) return { ok: false, error: 'Database is locked' };

  try {
    let trash = db.trashEncrypted ? decryptJSON(db.trashEncrypted, key) : [];
    trash = trash.filter((e) => e.id !== entryId);
    db.trashEncrypted = encryptJSON(trash, key);
    saveStore(store);
    return { ok: true, trash };
  } catch (err) {
    return { ok: false, error: 'Could not permanently delete entry' };
  }
}

function deleteDatabase(id, password) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === id);
  if (!db) return { ok: false, error: 'Database not found' };

  if (!verifyPassword(db, password)) return { ok: false, error: 'Incorrect password' };

  store.databases = store.databases.filter((d) => d.id !== id);
  saveStore(store);
  sessions.delete(id);
  return { ok: true };
}

function resetDatabasePassword(dbId, newPassword) {
  const store = loadStore();
  const db = store.databases.find((d) => d.id === dbId);
  if (!db) return { ok: false, error: 'Database not found' };

  const salt = crypto.randomBytes(16).toString('hex');
  const key = deriveKey(newPassword, salt);

  // Re-encrypt all existing entries with new key
  try {
    const oldKey = sessions.get(dbId);
    if (oldKey) {
      const entries = decryptJSON(db.entriesEncrypted, oldKey);
      db.entriesEncrypted = encryptJSON(entries, key);
    }

    db.salt = salt;
    db.passwordHash = hashPassword(newPassword, salt);
    saveStore(store);
    sessions.set(dbId, key);
    return { ok: true };
  } catch (err) {
    console.error('Error resetting password:', err);
    return { ok: false, error: 'Could not reset database password' };
  }
}

module.exports = {
  listDatabases,
  createDatabase,
  unlockDatabase,
  lockDatabase,
  addEntry,
  deleteEntry,
  deleteDatabase,
  resetDatabasePassword,
};
