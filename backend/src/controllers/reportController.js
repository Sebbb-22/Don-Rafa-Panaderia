const pool = require('../../config/db');

// UC-05: Generate Reports (FR-09)
exports.generateReport = async (req, res) => {
  const { type, date_from, date_to } = req.query;

  if (!['daily', 'weekly'].includes(type)) {
    return res.status(400).json({ error: 'El tipo de reporte debe ser "daily" o "weekly".' });
  }
  if (!date_from || !date_to) {
    return res.status(400).json({ error: 'Debe especificar un rango de fechas.' });
  }

  const [salesRows] = await pool.query(
    `SELECT COUNT(*) AS total_sales, COALESCE(SUM(total_amount), 0) AS total_revenue
     FROM sales WHERE sale_date BETWEEN ? AND ?`,
    [date_from, date_to]
  );

  const [topProducts] = await pool.query(
    `SELECT p.name, SUM(sd.quantity) AS units_sold, SUM(sd.quantity * sd.unit_price) AS revenue
     FROM sale_details sd
     JOIN sales s ON sd.sale_id = s.sale_id
     JOIN products p ON sd.product_id = p.product_id
     WHERE s.sale_date BETWEEN ? AND ?
     GROUP BY p.product_id
     ORDER BY units_sold DESC
     LIMIT 5`,
    [date_from, date_to]
  );

  const { total_sales, total_revenue } = salesRows[0];

  await pool.query(
    'INSERT INTO reports (report_type, date_from, date_to, total_sales, total_revenue) VALUES (?, ?, ?, ?, ?)',
    [type, date_from, date_to, total_sales, total_revenue]
  );

  res.json({
    report_type: type,
    date_from,
    date_to,
    total_sales,
    total_revenue,
    top_products: topProducts
  });
};
