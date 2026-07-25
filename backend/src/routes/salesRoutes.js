const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, salesController.registerSale);   // UC-02 + UC-07
router.get('/history', verifyToken, salesController.getSalesHistory); // FR-08

module.exports = router;
