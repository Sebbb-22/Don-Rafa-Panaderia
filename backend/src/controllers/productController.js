const pool = require('../../config/db');

// FR-04: Product Registration
exports.createProduct = async (req, res) => {
  const { name, price, stock, category, description, min_stock_alert } = req.body;

  if (!name || price == null || stock == null || !category) {
    return res.status(400).json({ error: 'Nombre, precio, stock y categoría son obligatorios.' });
  }
  if (price <= 0) {
    return res.status(400).json({ error: 'El precio debe ser un número positivo.' });
  }
  if (stock < 0) {
    return res.status(400).json({ error: 'El stock no puede ser negativo.' });
  }

  const [result] = await pool.query(
    'INSERT INTO products (name, price, stock, category, description, min_stock_alert) VALUES (?, ?, ?, ?, ?, ?)',
    [name, price, stock, category, description || null, min_stock_alert || 5]
  );

  // FR-08 / UC-14: auto-check low stock right after creation
  await checkAndCreateAlert(result.insertId, stock, min_stock_alert || 5);

  res.status(201).json({ message: 'Producto registrado correctamente.', product_id: result.insertId });
};

// FR-07 / FR-12: list products, optional category filter and search
exports.getProducts = async (req, res) => {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM products WHERE is_active = TRUE';
  const params = [];

  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (search) {
    sql += ' AND name LIKE ?';
    params.push(`%${search}%`);
  }
  sql += ' ORDER BY name ASC';

  const [rows] = await pool.query(sql, params);
  res.json(rows);
};

// FR-11: Edit Product
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, category, description, min_stock_alert } = req.body;

  const [existing] = await pool.query('SELECT * FROM products WHERE product_id = ?', [id]);
  if (existing.length === 0) {
    return res.status(404).json({ error: 'Producto no encontrado.' });
  }

  const updated = {
    name: name ?? existing[0].name,
    price: price ?? existing[0].price,
    stock: stock ?? existing[0].stock,
    category: category ?? existing[0].category,
    description: description ?? existing[0].description,
    min_stock_alert: min_stock_alert ?? existing[0].min_stock_alert
  };

  await pool.query(
    'UPDATE products SET name = ?, price = ?, stock = ?, category = ?, description = ?, min_stock_alert = ? WHERE product_id = ?',
    [updated.name, updated.price, updated.stock, updated.category, updated.description, updated.min_stock_alert, id]
  );

  await checkAndCreateAlert(id, updated.stock, updated.min_stock_alert);

  res.json({ message: 'Producto actualizado correctamente.' });
};

// FR-11: Delete Product (soft-delete to preserve sales history integrity)
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  const [existing] = await pool.query('SELECT * FROM products WHERE product_id = ?', [id]);
  if (existing.length === 0) {
    return res.status(404).json({ error: 'Producto no encontrado.' });
  }
  await pool.query('UPDATE products SET is_active = FALSE WHERE product_id = ?', [id]);
  res.json({ message: 'Producto eliminado correctamente.' });
};

// UC-06 / FR-10: Low Stock Alerts
exports.getAlerts = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.alert_id, a.stock_level, a.alert_date, a.resolved, p.name, p.product_id
     FROM alerts a JOIN products p ON a.product_id = p.product_id
     WHERE a.resolved = FALSE ORDER BY a.alert_date DESC`
  );
  res.json(rows);
};

exports.resolveAlert = async (req, res) => {
  const { id } = req.params;
  await pool.query('UPDATE alerts SET resolved = TRUE WHERE alert_id = ?', [id]);
  res.json({ message: 'Alerta marcada como resuelta.' });
};

// Shared helper used by createProduct, updateProduct and the sales flow
async function checkAndCreateAlert(productId, stock, threshold) {
  if (stock <= threshold) {
    await pool.query(
      'INSERT INTO alerts (product_id, stock_level, resolved) VALUES (?, ?, FALSE)',
      [productId, stock]
    );
  }
}

module.exports.checkAndCreateAlert = checkAndCreateAlert;
