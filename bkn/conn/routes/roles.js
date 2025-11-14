import express from 'express';
import { pool } from '../dbconf.js';

const router = express.Router();

router.get('/', async (req, res) => {
   let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`SELECT * FROM roles ORDER BY role_id ASC`);
  res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// 🔹 Obtener un rol por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
   let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`SELECT * FROM roles WHERE role_id = ?`, [id]);
  res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// Crear rol
router.post('/', async (req, res) => {
  const { name, description } = req.body;
   let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`CALL sp_add_role(?, ?)`, [name, description]);
  res.json({ message: 'Rol creado', data: rows[0][0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// Actualizar rol
router.put('/:id', async (req, res) => {
  const { name, description } = req.body;
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.query(`CALL sp_update_role(?, ?, ?)`, [id, name, description]);
  res.json({ message: 'Rol actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// Eliminar rol
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.query(`CALL sp_delete_role(?)`, [id]);
  res.json({ message: 'Rol eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

export default router;
