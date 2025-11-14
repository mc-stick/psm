import express from 'express';
import { pool } from '../dbconf.js';

const router = express.Router();

// 🔹 Obtener todos los servicios
router.get('/', async (req, res) => {
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const rows = await conn.query(`SELECT * FROM services ORDER BY service_id ASC`);
    res.json(rows); // 🔹 en mariadb, query devuelve directamente un array de objetos
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
});

// 🔹 Obtener un servicio por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
   let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const [rows] = await conn.query(`SELECT * FROM services WHERE service_id = ?`, [id]);
      
    res.json(rows[0] || null); // 🔹 en mariadb, query devuelve directamente un array de objetos
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
  
});

// Crear servicio
router.post('/', async (req, res) => {
  const { name, description } = req.body;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
    const [rows] = await conn.query(`CALL sp_add_service(?, ?)`, [name, description]);
    res.json({ message: 'Servicio creado', data: rows[0][0] });
    } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release(); // 🔹 liberar conexión
  }
  
});

// Actualizar servicio
router.put('/:id', async (req, res) => {
  const { name, description, is_active } = req.body;
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection(); // 🔹 MariaDB requiere obtener conexión antes de query
     await conn.query(`CALL sp_update_service(?, ?, ?, ?)`, [id, name, description, is_active]);
  res.json({ message: 'Servicio actualizado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

// Eliminar servicio
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  let conn;
  try {
    conn = await pool.getConnection();
    await conn.query('CALL sp_delete_service(?)', [id]);
  res.json({ message: 'Servicio eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) conn.release();
  }
});

export default router;
