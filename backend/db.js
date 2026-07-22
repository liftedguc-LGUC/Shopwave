// Simple JSON file-based "database" helper
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');

function readDB(collection) {
  const file = path.join(dataDir, `${collection}.json`);
  if (!fs.existsSync(file)) fs.writeFileSync(file, '[]');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeDB(collection, data) {
  const file = path.join(dataDir, `${collection}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

module.exports = { readDB, writeDB, generateId };
