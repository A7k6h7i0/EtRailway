const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  addComment,
  uploadAttachment,
} = require('../controllers/taskController');
const { protect, adminOnly } = require('../middleware/auth');
const { validate } = require('../middleware/error');
const upload = require('../middleware/upload');

const router = express.Router();

router
  .route('/')
  .get(protect, getTasks)
  .post(
    protect,
    adminOnly,
    [
      body('title').trim().notEmpty().withMessage('Task title is required').isLength({ max: 100 }),
      body('project').notEmpty().withMessage('Project is required'),
      body('priority').optional().isIn(['low', 'medium', 'high']),
      body('status').optional().isIn(['pending', 'in-progress', 'completed']),
      body('dueDate').optional().isISO8601().withMessage('Invalid date format'),
    ],
    validate,
    createTask
  );

router
  .route('/:id')
  .put(protect, updateTask)
  .delete(protect, adminOnly, deleteTask);

router.post('/:id/comments', protect, [body('text').trim().notEmpty().withMessage('Comment text is required')], validate, addComment);

router.post('/:id/attachments', protect, upload.single('file'), uploadAttachment);

module.exports = router;
