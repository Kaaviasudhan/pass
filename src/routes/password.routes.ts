import { Router } from 'express';
import {
  getPasswords,
  getPassword,
  createPassword,
  updatePassword,
  deletePassword,
  bulkDeletePasswords,
  generatePassword,
  getCategories,
  getPasswordStats
} from '../controllers/password.controller';
import { authenticate } from '../middlewares/auth.middleware';
import {
  validateCreatePassword,
  validateUpdatePassword,
  validatePasswordFilters
} from '../middlewares/validation.middleware';

const router = Router();

// Public routes
// @route   GET /api/passwords/generate
// @desc    Generate secure password
// @access  Public
router.get('/generate', generatePassword);

// Apply authentication to all other routes
router.use(authenticate);

// @route   GET /api/passwords
// @desc    Get all passwords for user
// @access  Private
router.get('/getPasswords', validatePasswordFilters, getPasswords);

// @route   GET /api/passwords/categories
// @desc    Get user's password categories
// @access  Private
router.get('/categories', getCategories);

// @route   GET /api/passwords/stats
// @desc    Get password statistics
// @access  Private
router.get('/stats', getPasswordStats);

// @route   POST /api/passwords
// @desc    Create new password entry
// @access  Private
router.post('/', validateCreatePassword, createPassword);

// @route   DELETE /api/passwords/bulk
// @desc    Bulk delete passwords
// @access  Private
router.delete('/bulk', bulkDeletePasswords);

// @route   GET /api/passwords/:id
// @desc    Get single password entry
// @access  Private
router.get('/getPassword:id', getPassword);

// @route   PUT /api/passwords/:id
// @desc    Update password entry
// @access  Private
router.put('/:id', validateUpdatePassword, updatePassword);

// @route   DELETE /api/passwords/:id
// @desc    Delete password entry
// @access  Private
router.delete('/:id', deletePassword);

export default router;