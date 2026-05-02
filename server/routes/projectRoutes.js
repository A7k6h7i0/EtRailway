const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, adminOnly } = require('../middleware/auth');
const { validate } = require('../middleware/error');

const router = express.Router();

router
  .route('/')
  .get(protect, getProjects)
  .post(
    protect,
    adminOnly,
    [
      body('title').trim().notEmpty().withMessage('Project title is required').isLength({ max: 100 }),
      body('description').optional().isLength({ max: 1000 }),
      body('deadline').optional().isISO8601().withMessage('Invalid date format'),
      body('status').optional().isIn(['planning', 'active', 'on-hold', 'completed']),
    ],
    validate,
    createProject
  );

router
  .route('/:id')
  .get(protect, getProject)
  .put(protect, adminOnly, updateProject)
  .delete(protect, adminOnly, deleteProject);

module.exports = router;
