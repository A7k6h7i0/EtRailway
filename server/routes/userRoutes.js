const express = require('express');
const {
  getUsers,
  updateProfile,
  changePassword,
  markNotifRead,
  markAllNotifsRead,
  updateUserRole,
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', protect, adminOnly, getUsers);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.put('/password', protect, changePassword);
router.put('/notifications/read-all', protect, markAllNotifsRead);
router.put('/notifications/:notifId/read', protect, markNotifRead);
router.put('/:id/role', protect, adminOnly, updateUserRole);

module.exports = router;
