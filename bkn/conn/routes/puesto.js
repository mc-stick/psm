import express from 'express';
import { pool } from '../dbconf.js';

const router = express.Router();

// 🔹 Listar todos los puestos
router.get('/', async (req, res) => {
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`
    SELECT p.*, p.nombre AS service_nombre
    FROM puesto p
    ORDER BY p.id;
  `);
    res.json(rows); // 🔹 en mariadb, query devuelve directamente un array de objetos
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
});

// 🔹 Obtener puesto por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`
    SELECT p.*, p.nombre AS service_nombre
    FROM puesto p
    WHERE p.id = ?;
  `, [id]);
    res.json(rows[0] || null); // 🔹 en mariadb, query devuelve directamente un array de objetos
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
  
});

// Crear puesto
router.post('/', async (req, res) => {
  const { nombre, descripcion } = req.body;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`CALL sp_add_puesto(?, ?)`, [
    nombre, descripcion
  ]);
    res.json({ message: 'Puesto creado', data: rows[0] }); // 🔹 en mariadb, query devuelve directamente un array de objetos
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
  
});

// Actualizar puesto
router.put('/:id', async (req, res) => {
  const { nombre, descripcion } = req.body;
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`CALL sp_update_puesto(?, ?, ?)`, [
    id, nombre, descripcion
  ]);
  res.json({ message: 'Puesto actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
});

// Eliminar puesto
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`CALL sp_delete_puesto(?)`, [id]);
  res.json({ message: 'Puesto eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
});

export default router;
