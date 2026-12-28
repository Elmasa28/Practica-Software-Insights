// Laboratorio educativo: API REST de inventario con MySQL.
// Únicamente para desarrollo local: falta autenticación de usuarios finales.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

for (const clave of ['DB_USER', 'DB_PASSWORD', 'DB_NAME']) {
  if (!process.env[clave]) {
    throw new Error(`Falta ${clave}. Copia .env.example a .env y configura MySQL.`);
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 5,
  // Para importes pequeños de laboratorio: devuelve DECIMAL como Number.
  // En sistemas financieros evitar conversiones con pérdida de precisión.
  decimalNumbers: true,
});

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(cors()); // Para pruebas locales; restringir orígenes en producción.

function validarProducto(cuerpo) {
  if (!cuerpo || typeof cuerpo.nombre !== 'string' || !cuerpo.nombre.trim()) return null;
  if (cuerpo.precio === undefined || cuerpo.precio === null ||
      cuerpo.existencia === undefined || cuerpo.existencia === null) return null;
  const precio = Number(cuerpo.precio);
  const existencia = Number(cuerpo.existencia);
  if (!Number.isFinite(precio) || precio < 0 || precio > 99999999.99 ||
      !Number.isSafeInteger(existencia) || existencia < 0 || existencia > 2147483647) return null;
  const nombre = cuerpo.nombre.trim();
  if (nombre.length > 120) return null;
  return { nombre, precio: Math.round(precio * 100) / 100, existencia };
}

function idValido(valor) {
  const id = Number(valor);
  return Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function errorDB(res, error) {
  console.error('Error de MySQL:', error.message);
  res.status(500).json({ error: 'No se pudo acceder a la base de datos.' });
}

app.get('/api/salud', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ estado: 'ok', base_de_datos: 'mysql' });
  } catch (error) {
    console.error('MySQL no disponible:', error.message);
    res.status(503).json({ estado: 'error', base_de_datos: 'mysql' });
  }
});

app.get('/api/productos', async (_req, res) => {
  try {
    const [productos] = await pool.execute(
      'SELECT id, nombre, precio, existencia FROM productos ORDER BY id DESC'
    );
    res.json(productos);
  } catch (error) { errorDB(res, error); }
});

app.get('/api/productos/:id', async (req, res) => {
  const id = idValido(req.params.id);
  if (id === null) return res.status(400).json({ error: 'ID inválido' });
  try {
    const [filas] = await pool.execute(
      'SELECT id, nombre, precio, existencia FROM productos WHERE id = ?', [id]
    );
    if (!filas.length) return res.status(404).json({ error: 'No encontrado' });
    res.json(filas[0]);
  } catch (error) { errorDB(res, error); }
});

app.post('/api/productos', async (req, res) => {
  const datos = validarProducto(req.body);
  if (!datos) return res.status(400).json({ error: 'Nombre, precio y existencia válidos son obligatorios' });
  try {
    const [resultado] = await pool.execute(
      'INSERT INTO productos (nombre, precio, existencia) VALUES (?, ?, ?)',
      [datos.nombre, datos.precio, datos.existencia]
    );
    const [filas] = await pool.execute(
      'SELECT id, nombre, precio, existencia FROM productos WHERE id = ?',
      [resultado.insertId]
    );
    res.status(201).json(filas[0]);
  } catch (error) { errorDB(res, error); }
});

app.put('/api/productos/:id', async (req, res) => {
  const id = idValido(req.params.id);
  if (id === null) return res.status(400).json({ error: 'ID inválido' });
  const datos = validarProducto(req.body);
  if (!datos) return res.status(400).json({ error: 'Datos inválidos' });
  try {
    const [existe] = await pool.execute('SELECT id FROM productos WHERE id = ?', [id]);
    if (!existe.length) return res.status(404).json({ error: 'No encontrado' });
    await pool.execute(
      'UPDATE productos SET nombre = ?, precio = ?, existencia = ? WHERE id = ?',
      [datos.nombre, datos.precio, datos.existencia, id]
    );
    const [filas] = await pool.execute(
      'SELECT id, nombre, precio, existencia FROM productos WHERE id = ?', [id]
    );
    res.json(filas[0]);
  } catch (error) { errorDB(res, error); }
});

app.delete('/api/productos/:id', async (req, res) => {
  const id = idValido(req.params.id);
  if (id === null) return res.status(400).json({ error: 'ID inválido' });
  try {
    const [resultado] = await pool.execute('DELETE FROM productos WHERE id = ?', [id]);
    if (!resultado.affectedRows) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).send();
  } catch (error) { errorDB(res, error); }
});

const puerto = Number(process.env.PORT || 3000);
const host = process.env.API_HOST || '127.0.0.1';
try {
  const conexion = await pool.getConnection();
  await conexion.query('SELECT 1');
  conexion.release();
  app.listen(puerto, host, () => {
    console.log(`API conectada a MySQL: http://${host}:${puerto}/api/productos`);
  });
} catch (error) {
  console.error('No fue posible conectar a MySQL:', error.message);
  console.error('Revisa que MySQL esté encendido, schema.sql y los datos de .env.');
  process.exitCode = 1;
  await pool.end();
}
