const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
 
const app = express();
 
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
 
// ✅ Endre disse til dine MySQL-detaljer
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Simborg08',        // <-- fyll inn
  database: 'todo_app',
};
 
// Lag en connection pool (anbefalt)
const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
 
// Enkel helsesjekk
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
 
// 1) Hent alle todos
app.get('/todos', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, completed FROM todos ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// 2) Legg til en todo
app.post('/todos', async (req, res) => {
  try {
    const { title } = req.body;
 
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title er påkrevd' });
    }
 
    const cleanTitle = title.trim();
 
    const [result] = await pool.query(
      'INSERT INTO todos (title, completed) VALUES (?, ?)',
      [cleanTitle, false]
    );
 
    res.status(201).json({
      id: result.insertId,
      title: cleanTitle,
      completed: false,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// 3) Oppdater todo (tittel og/eller completed)
app.put('/todos/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, completed } = req.body;
 
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Ugyldig id' });
    }
 
    // Bygg dynamisk UPDATE basert på felter som faktisk finnes
    const fields = [];
    const values = [];
 
    if (typeof title === 'string') {
      const cleanTitle = title.trim();
      if (!cleanTitle) return res.status(400).json({ error: 'title kan ikke være tom' });
      fields.push('title = ?');
      values.push(cleanTitle);
    }
 
    if (typeof completed === 'boolean') {
      fields.push('completed = ?');
      values.push(completed);
    }
 
    if (fields.length === 0) {
      return res.status(400).json({ error: 'Send minst ett felt: title eller completed' });
    }
 
    values.push(id);
 
    const [result] = await pool.query(
      `UPDATE todos SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
 
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Fant ikke todo' });
    }
 
    const [rows] = await pool.query(
      'SELECT id, title, completed FROM todos WHERE id = ?',
      [id]
    );
 
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// 4) Toggle completed (praktisk)
app.patch('/todos/:id/toggle', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Ugyldig id' });
 
    const [result] = await pool.query(
      'UPDATE todos SET completed = NOT completed WHERE id = ?',
      [id]
    );
 
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Fant ikke todo' });
    }
 
    const [rows] = await pool.query(
      'SELECT id, title, completed FROM todos WHERE id = ?',
      [id]
    );
 
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// 5) Slett en todo
app.delete('/todos/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Ugyldig id' });
 
    const [result] = await pool.query('DELETE FROM todos WHERE id = ?', [id]);
 
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Fant ikke todo' });
    }
 
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
 
// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server kjører på http://localhost:${PORT}`);
});