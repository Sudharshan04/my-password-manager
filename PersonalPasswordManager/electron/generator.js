const crypto = require("crypto");

function generatePassword({ length = 20, symbols = true } = {}) {
  const size = Math.min(Math.max(length, 8), 128);
  let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  if (symbols) chars += "!@#$%^&*()-_=+[]{}";

  let out = "";
  for (let i = 0; i < size; i++) out += chars[crypto.randomInt(chars.length)];
  return out;
}

module.exports = { generatePassword };
