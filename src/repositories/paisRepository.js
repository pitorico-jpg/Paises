const pool = require('../config/database');

async function findAll(search = '') {
  const term = `%${search}%`;
  const [rows] = await pool.execute(
    `SELECT id, pais_descripcion AS nombre, capital, continente, poblacion
     FROM paises
     WHERE pais_descripcion LIKE ? OR capital LIKE ? OR continente LIKE ?
     ORDER BY pais_descripcion ASC`,
    [term, term, term],
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, pais_descripcion AS nombre, capital, continente, poblacion FROM paises WHERE id = ?',
    [id],
  );
  return rows[0] || null;
}

async function create(country) {
  const [result] = await pool.execute(
    'INSERT INTO paises (pais_descripcion, capital, continente, poblacion) VALUES (?, ?, ?, ?)',
    [country.nombre, country.capital, country.continente, country.poblacion],
  );
  return findById(result.insertId);
}

async function update(id, country) {
  const [result] = await pool.execute(
    `UPDATE paises
    SET pais_descripcion = ?, capital = ?, continente = ?, poblacion = ?
     WHERE id = ?`,
    [country.nombre, country.capital, country.continente, country.poblacion, id],
  );
  return result.affectedRows > 0 ? findById(id) : null;
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM paises WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { create, findAll, findById, remove, update };