// Kelompok 7 — Rekayasa API (F09252013) | Universitas Tadulako
// Linolian (F5512520060) | Abdul Aziz (F5512520065) | Abdullah Hanif (F5512520055)
// Ryan Prasetya (F5512520053) | Yusuf Satrio Yudho (F5512520070)
// Program pendaftar pengguna — Praktikum 5 Rekayasa API
// Cara pakai: node buat-user.js <username> <password> <admin|editor|viewer>

const crypto = require('crypto');
const fs     = require('fs');
const path   = require('path');

const USER_FILE = path.join(__dirname, 'data', 'users.json');

// Eksperimen 1: role viewer ditambahkan ke daftar role sah
const ROLE_SAH = ['admin', 'editor', 'viewer'];

const [username, password, role] = process.argv.slice(2);

if (!username || !password || !ROLE_SAH.includes(role)) {
  console.log(`Cara pakai: node buat-user.js <username> <password> <${ROLE_SAH.join('|')}>`);
  process.exit(1);
}

let users = [];
if (fs.existsSync(USER_FILE)) {
  users = JSON.parse(fs.readFileSync(USER_FILE, 'utf8'));
}

if (users.some((u) => u.username === username)) {
  console.log(`Username ${username} sudah terdaftar`);
  process.exit(1);
}

const salt         = crypto.randomBytes(16).toString('hex');
const passwordHash = crypto.scryptSync(password, salt, 32).toString('hex');
const idBaru       = users.length === 0 ? 1 : Math.max(...users.map((u) => u.id)) + 1;

users.push({
  id:           idBaru,
  username:     username,
  role:         role,
  salt:         salt,
  passwordHash: passwordHash
});

fs.writeFileSync(USER_FILE, JSON.stringify(users, null, 2));
console.log(`User ${username} dengan role ${role} berhasil dibuat`);
