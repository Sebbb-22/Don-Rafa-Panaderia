const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, productController.getProducts);                          // FR-07, FR-12
router.post('/', verifyToken, requireRole('admin'), productController.createProduct);  // FR-04
router.put('/:id', verifyToken, requireRole('admin'), productController.updateProduct);// FR-11
router.delete('/:id', verifyToken, requireRole('admin'), productController.deleteProduct); // FR-11

router.get('/alerts/low-stock', verifyToken, productController.getAlerts);             // UC-06
router.put('/alerts/:id/resolve', verifyToken, requireRole('admin'), productController.resolveAlert);

module.exports = router;
