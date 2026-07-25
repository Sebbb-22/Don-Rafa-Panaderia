const pool = require('../../config/db');
const { checkAndCreateAlert } = require('./productController');

// UC-02 (Register Sale) + UC-07 (Process Payment) combined,
// since the POS screen processes both in a single transaction.
// FR-05, FR-06, FR-11 (cash change), FR-12 (receipt generation, returned to client)
exports.registerSale = async (req, res) => {
  const { items, payment_type, amount_paid } = req.body;
  const user_id = req.user.user_id;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'La venta debe incluir al menos un producto.' });
  }
  if (!['cash', 'card'].includes(payment_type)) {
    return res.status(400).json({ error: 'Método de pago inválido.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let total = 0;
    const productSnapshots = [];

    for (const item of items) {
      const [productRows] = await connection.query(
        'SELECT * FROM products WHERE product_id = ? FOR UPDATE',
        [item.product_id]
      );
      if (productRows.length === 0) {
        throw new Error(`Producto ${item.product_id} no encontrado.`);
      }
      const product = productRows[0];
      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para "${product.name}".`);
      }
      total += parseFloat(product.price) * item.quantity;
      productSnapshots.push({ ...product, quantity: item.quantity });
    }

    let change_given = null;
    if (payment_type === 'cash') {
      if (amount_paid == null || amount_paid < total) {
        throw new Error('El efectivo recibido es insuficiente.');
      }
      change_given = parseFloat((amount_paid - total).toFixed(2));
    }

    const [saleResult] = await connection.query(
      'INSERT INTO sales (user_id, total_amount, payment_type, amount_paid, change_given) VALUES (?, ?, ?, ?, ?)',
      [user_id, total, payment_type, amount_paid || null, change_given]
    );
    const sale_id = saleResult.insertId;

    // FR-06: automatic inventory update for every item sold
    for (const item of productSnapshots) {
      await connection.query(
        'INSERT INTO sale_details (sale_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [sale_id, item.product_id, item.quantity, item.price]
      );
      const newStock = item.stock - item.quantity;
      await connection.query('UPDATE products SET stock = ? WHERE product_id = ?', [newStock, item.product_id]);
      await checkAndCreateAlert(item.product_id, newStock, item.min_stock_alert);
    }

    await connection.commit();

    // Receipt payload (FR-12), generated for the client to render/print
    res.status(201).json({
      message: 'Venta registrada exitosamente.',
      receipt: {
        sale_id,
        sale_date: new Date(),
        items: productSnapshots.map(p => ({ name: p.name, quantity: p.quantity, unit_price: p.price })),
        total_amount: total,
        payment_type,
        amount_paid,
        change_given
      }
    });
  } catch (err) {
    await connection.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    connection.release();
  }
};

// FR-08: Sales History
exports.getSalesHistory = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.sale_id, s.sale_date, s.total_amount, s.payment_type, u.username AS cashier
     FROM sales s JOIN users u ON s.user_id = u.user_id
     ORDER BY s.sale_date DESC LIMIT 100`
  );
  res.json(rows);
};
