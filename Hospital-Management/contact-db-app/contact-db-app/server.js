const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

const DB_CONFIG = {
  host:     process.env.DB_HOST     || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'contacts_db',
};

let pool;

async function initDB() {
  const tempConn = await mysql.createConnection({
    host: DB_CONFIG.host, port: DB_CONFIG.port,
    user: DB_CONFIG.user, password: DB_CONFIG.password,
  });
  await tempConn.execute(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\``);
  await tempConn.end();

  pool = mysql.createPool(DB_CONFIG);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS contacts (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      full_name  VARCHAR(100) NOT NULL,
      email      VARCHAR(150) NOT NULL UNIQUE,
      phone      VARCHAR(30),
      subject    VARCHAR(100),
      message    TEXT,
      extra      TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add extra column if it doesn't exist (for upgrades)
  try {
    await pool.execute(`ALTER TABLE contacts ADD COLUMN extra TEXT`);
  } catch(e) { /* already exists, ignore */ }

  console.log('✅ Database & table ready');
}

// Add extra column route (called from frontend)
app.post('/api/add-extra-column', async (req, res) => {
  try {
    await pool.execute(`ALTER TABLE contacts ADD COLUMN extra TEXT`);
  } catch(e) { /* already exists */ }
  res.json({ ok: true });
});

// Register patient
app.post('/api/contacts', async (req, res) => {
  const { full_name, email, phone, subject, message, extra } = req.body;
  if (!full_name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO contacts (full_name, email, phone, subject, message, extra)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [full_name, email, phone || null, subject || null, message || null, extra || null]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'This patient is already registered.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database error.' });
  }
});

// Get all patients
app.get('/api/contacts', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error.' });
  }
});

// Delete patient
app.delete('/api/contacts/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM contacts WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error.' });
  }
});

const PORT = process.env.PORT || 3000;
initDB()
  .then(() => app.listen(PORT, () =>
    console.log(`🚀 Server running at http://localhost:${PORT}`)
  ))
  .catch(err => {
    console.error('❌ Failed to connect to MySQL:', err.message);
    process.exit(1);
  });