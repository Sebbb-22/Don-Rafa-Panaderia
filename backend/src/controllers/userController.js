const bcrypt = require('bcryptjs');
const pool = require('../../config/db');
const { isValidUsername, isValidPassword, isValidEmail } = require('../utils/validators');

// UC-VU: View Users — supports search + filters by role/status (FR-21, FR-24)
exports.getUsers = async (req, res) => {
  const { search, role, status } = req.query;
  let sql = 'SELECT user_id, full_name, username, email, role, is_active, created_at FROM users WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (username LIKE ? OR full_name LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (role) {
    sql += ' AND role = ?';
    params.push(role);
  }
  if (status) {
    sql += ' AND is_active = ?';
    params.push(status === 'active' ? 1 : 0);
  }
  sql += ' ORDER BY created_at DESC';

  const [rows] = await pool.query(sql, params);
  res.json(rows);
};

// UC-CU: Create User (FR-15, FR-16, FR-17, FR-18, FR-19, FR-20)
exports.createUser = async (req, res) => {
  const { full_name, username, email, password, password_confirmation, role } = req.body;

  if (!full_name || !username || !email || !password || !role) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
  }
  if (!isValidUsername(username)) {
    return res.status(400).json({ error: 'El usuario debe tener entre 4 y 20 caracteres.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Formato de correo inválido.' });
  }
  if (!isValidPassword(password)) {
    return res.status(400).json({ error: 'La contraseña no cumple los requisitos de fortaleza.' });
  }
  if (password !== password_confirmation) {
    return res.status(400).json({ error: 'Las contraseñas no coinciden.' });
  }
  if (!['admin', 'cashier'].includes(role)) {
    return res.status(400).json({ error: 'Debe seleccionarse un rol válido.' });
  }

  try {
    const [existingUsername] = await pool.query('SELECT user_id FROM users WHERE username = ?', [username]);
    if (existingUsername.length > 0) {
      return res.status(409).json({ error: 'El nombre de usuario ya existe.' });
    }
    const [existingEmail] = await pool.query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return res.status(409).json({ error: 'El correo electrónico ya está registrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (full_name, username, password_hash, role, email, is_active) VALUES (?, ?, ?, ?, ?, TRUE)',
      [full_name, username, passwordHash, role, email]
    );

    res.status(201).json({ message: 'Usuario creado exitosamente.', user_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor al crear el usuario.' });
  }
};

// UC-EU: Edit User (FR-16, FR-22)
exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { full_name, email, role, is_active } = req.body;

  if (email && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Formato de correo inválido.' });
  }

  try {
    const [existing] = await pool.query('SELECT * FROM users WHERE user_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    await pool.query(
      'UPDATE users SET full_name = ?, email = ?, role = ?, is_active = ? WHERE user_id = ?',
      [
        full_name ?? existing[0].full_name,
        email ?? existing[0].email,
        role ?? existing[0].role,
        is_active !== undefined ? is_active : existing[0].is_active,
        id
      ]
    );

    res.json({ message: 'Usuario actualizado correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor al actualizar el usuario.' });
  }
};

// UC-EliU: Delete User (FR-23, NFR-17 confirmation handled on the frontend)
exports.deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const [existing] = await pool.query('SELECT * FROM users WHERE user_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    await pool.query('DELETE FROM users WHERE user_id = ?', [id]);
    res.json({ message: 'Usuario eliminado correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor al eliminar el usuario.' });
  }
};
