import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import User from '../models/user.model';
import Password from '../models/password.model';
import { STATUS_CODES } from '../constants/statusCodes';
import { MESSAGES } from '../constants/messages';
import { IUserStats } from '../interfaces/IUser';
import logger from '../utils/logger';

interface AuthRequest extends Request {
  user?: any;
}

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.USER_NOT_FOUND
      });
    }

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          lastLogin: user.lastLogin
        }
      }
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { name, email } = req.body;
    const userId = req.user._id;

    // Check if email is already taken by another user
    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(STATUS_CODES.CONFLICT).json({
          success: false,
          message: MESSAGES.USER_ALREADY_EXISTS
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { ...(name && { name }), ...(email && { email }) },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.USER_NOT_FOUND
      });
    }

    logger.info(`Profile updated for user: ${user.email}`);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.PROFILE_UPDATED,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    // Get user with password
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.USER_NOT_FOUND
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.INVALID_PASSWORD
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    logger.info(`Password changed for user: ${user.email}`);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.PASSWORD_CHANGED
    });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const getUserStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;
    
    // Get total password count
    const totalPasswords = await Password.countDocuments({ userId });
    
    // Get passwords by category
    const categoryStats = await Password.aggregate([
      { $match: { userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    const passwordsByCategory = categoryStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {} as Record<string, number>);
    
    // Get password strength distribution
    const strengthStats = await Password.aggregate([
      { $match: { userId } },
      { $group: { _id: '$passwordStrength', count: { $sum: 1 } } }
    ]);
    
    const passwordStrengthDistribution = {
      weak: 0,
      medium: 0,
      strong: 0
    };
    
    strengthStats.forEach(item => {
      passwordStrengthDistribution[item._id as keyof typeof passwordStrengthDistribution] = item.count;
    });
    
    // Get recent activity
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);
    
    const passwordsCreatedThisMonth = await Password.countDocuments({
      userId,
      createdAt: { $gte: currentMonth }
    });
    
    const passwordsUpdatedThisMonth = await Password.countDocuments({
      userId,
      updatedAt: { $gte: currentMonth },
      createdAt: { $lt: currentMonth }
    });

    const stats: IUserStats = {
      totalPasswords,
      passwordsByCategory,
      passwordStrengthDistribution,
      recentActivity: {
        lastLogin: req.user.lastLogin,
        passwordsCreatedThisMonth,
        passwordsUpdatedThisMonth
      }
    };

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get user stats error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;

    // Delete all user's passwords first
    await Password.deleteMany({ userId });
    
    // Delete user account
    await User.findByIdAndDelete(userId);

    logger.info(`Account deleted for user: ${req.user.email}`);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.ACCOUNT_DELETED
    });
  } catch (error) {
    logger.error('Delete account error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};