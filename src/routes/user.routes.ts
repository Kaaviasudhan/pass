import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  getUserStats,
  deleteAccount
} from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validateUpdateProfile, validateChangePassword } from '../middlewares/validation.middleware';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', validateUpdateProfile, updateProfile);

// @route   POST /api/users/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', validateChangePassword, changePassword);

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', getUserStats);

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', deleteAccount);

export default router;