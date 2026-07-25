const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('admin'));

router.get('/', userController.getUsers);          // UC-VU
router.post('/', userController.createUser);        // UC-CU
router.put('/:id', userController.updateUser);       // UC-EU
router.delete('/:id', userController.deleteUser);    // UC-EliU

module.exports = router;
