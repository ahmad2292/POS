const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../saas_pos.db');
const db = new sqlite3.Database(dbPath);

const query = (text, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(text, params, (err, rows) => {
      if (err) reject(err);
      else resolve({ rows });
    });
  });
};

module.exports = { query };