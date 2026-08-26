const path = require('path');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('./db');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');

const app = express();
const PORT = 3000;
const SALT_ROUNDS = 10;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Faltan campos: name, email y password son obligatorios' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const { nextPosition } = db
      .prepare('SELECT COALESCE(MAX(position), 0) + 1 AS nextPosition FROM waitlist')
      .get();

    db.prepare(
      'INSERT INTO waitlist (name, email, password_hash, position) VALUES (?, ?, ?, ?)'
    ).run(name, email, passwordHash, nextPosition);

    res.status(201).json({ success: true, position: nextPosition });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Faltan campos: email y password son obligatorios' });
  }

  const user = db.prepare('SELECT * FROM waitlist WHERE email = ?').get(email);
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token });
});

app.get('/api/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT name, email, position FROM waitlist WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }

  const { total } = db.prepare('SELECT COUNT(*) AS total FROM waitlist').get();

  res.json({
    name: user.name,
    email: user.email,
    position: user.position,
    total,
  });
});

app.listen(PORT, () => {
  console.log(`Kōhi backend escuchando en http://localhost:${PORT}`);
});
