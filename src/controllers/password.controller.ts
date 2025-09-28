import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Password from '../models/password.model';
import { encrypt, decrypt } from '../helpers/encrypt';
import { generateSecurePassword, assessPasswordStrength } from '../helpers/passwordGen';
import { STATUS_CODES } from '../constants/statusCodes';
import { MESSAGES } from '../constants/messages';
import { IPasswordFilters, IPasswordStats } from '../interfaces/IPassword';
import logger from '../utils/logger';

interface AuthRequest extends Request {
  user?: any;
}

export const getPasswords = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const userId = req.user._id;
    const {
      search,
      category,
      passwordStrength,
      page = 1,
      limit = 10,
      sortBy = 'updatedAt',
      sortOrder = 'desc'
    }: IPasswordFilters = req.query;

    // Build query
    const query: any = { userId };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { url: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      query.category = category;
    }
    
    if (passwordStrength) {
      query.passwordStrength = passwordStrength;
    }

    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);
    
    // Build sort object
    const sortObj: any = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const passwords = await Password.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit))
      .select('-__v');

    // Get total count for pagination
    const total = await Password.countDocuments(query);

    // Decrypt passwords before sending
    const decryptedPasswords = passwords.map(password => {
      const passwordObj = password.toObject();
      passwordObj.password = decrypt(passwordObj.password);
      return passwordObj;
    });

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: {
        credentials: decryptedPasswords,
        pagination: {
          current: Number(page),
          pages: Math.ceil(total / Number(limit)),
          total,
          limit: Number(limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get passwords error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const getPassword = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const password = await Password.findOne({ _id: id, userId });
    if (!password) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.PASSWORD_NOT_FOUND
      });
    }

    // Update access tracking
    password.lastAccessed = new Date();
    password.accessCount += 1;
    await password.save();

    // Decrypt password before sending
    const passwordObj = password.toObject();
    passwordObj.password = decrypt(passwordObj.password);

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: { credential: passwordObj }
    });
  } catch (error) {
    logger.error('Get password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const createPassword = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { title, username, password, url, notes, category } = req.body;
    const userId = req.user._id;

    // Validate required fields
    if (!password) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: 'Password is required'
      });
    }

    // Assess password strength
    const passwordStrength = assessPasswordStrength(password);

    // Encrypt password
    const encryptedPassword = encrypt(password);

    const newPassword = await Password.create({
      userId,
      title,
      username,
      password: encryptedPassword,
      url,
      notes,
      category,
      passwordStrength
    });

    logger.info(`Password entry created by user: ${req.user.email}, title: ${title}`);

    // Return without encrypted password
    const responsePassword = newPassword.toObject();
    responsePassword.password = password;

    res.status(STATUS_CODES.CREATED).json({
      success: true,
      message: MESSAGES.PASSWORD_CREATED,
      data: { credential: responsePassword }
    });
  } catch (error) {
    logger.error('Create password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const updatePassword = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const userId = req.user._id;
    const updateData = { ...req.body };

    // Find existing password
    const existingPassword = await Password.findOne({ _id: id, userId });
    if (!existingPassword) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.PASSWORD_NOT_FOUND
      });
    }

    // If password is being updated, encrypt it and assess strength
    if (updateData.password) {
      updateData.passwordStrength = assessPasswordStrength(updateData.password);
      updateData.password = encrypt(updateData.password);
    }

    const updatedPassword = await Password.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    logger.info(`Password entry updated by user: ${req.user.email}, id: ${id}`);

    // Decrypt password before sending response
    const responsePassword = updatedPassword!.toObject();
    responsePassword.password = decrypt(responsePassword.password);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.PASSWORD_UPDATED,
      data: { credential: responsePassword }
    });
  } catch (error) {
    logger.error('Update password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const deletePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const deletedPassword = await Password.findOneAndDelete({ _id: id, userId });
    if (!deletedPassword) {
      return res.status(STATUS_CODES.NOT_FOUND).json({
        success: false,
        message: MESSAGES.PASSWORD_NOT_FOUND
      });
    }

    logger.info(`Password entry deleted by user: ${req.user.email}, id: ${id}`);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.PASSWORD_DELETED
    });
  } catch (error) {
    logger.error('Delete password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const bulkDeletePasswords = async (req: AuthRequest, res: Response) => {
  try {
    const { ids } = req.body;
    const userId = req.user._id;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: 'Please provide an array of password IDs'
      });
    }

    const result = await Password.deleteMany({
      _id: { $in: ids },
      userId
    });

    logger.info(`Bulk delete performed by user: ${req.user.email}, deleted: ${result.deletedCount}`);

    res.status(STATUS_CODES.OK).json({
      success: true,
      message: MESSAGES.PASSWORDS_BULK_DELETED,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    logger.error('Bulk delete passwords error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const generatePassword = async (req: Request, res: Response) => {
  try {
    const options = req.query;
    const password = generateSecurePassword({
      length: parseInt(options.length as string) || 16,
      includeUppercase: options.includeUppercase !== 'false',
      includeLowercase: options.includeLowercase !== 'false',
      includeNumbers: options.includeNumbers !== 'false',
      includeSymbols: options.includeSymbols !== 'false',
      excludeSimilar: options.excludeSimilar !== 'false',
      excludeAmbiguous: options.excludeAmbiguous !== 'false'
    });

    const strength = assessPasswordStrength(password);

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: {
        password,
        strength,
        length: password.length
      }
    });
  } catch (error) {
    logger.error('Generate password error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;
    
    const categories = await Password.aggregate([
      { $match: { userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const categoriesWithLabels = categories.map(cat => ({
      value: cat._id,
      label: cat._id.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
      count: cat.count
    }));

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: { categories: categoriesWithLabels }
    });
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};

export const getPasswordStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;
    
    // Get total count
    const total = await Password.countDocuments({ userId });
    
    // Get by category
    const categoryStats = await Password.aggregate([
      { $match: { userId } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    const byCategory = categoryStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {} as Record<string, number>);
    
    // Get password strength distribution
    const strengthStats = await Password.aggregate([
      { $match: { userId } },
      { $group: { _id: '$passwordStrength', count: { $sum: 1 } } }
    ]);
    
    const passwordStrength = {
      weak: 0,
      medium: 0,
      strong: 0
    };
    
    strengthStats.forEach(item => {
      passwordStrength[item._id as keyof typeof passwordStrength] = item.count;
    });

    const stats: IPasswordStats = {
      total,
      byCategory,
      passwordStrength
    };

    res.status(STATUS_CODES.OK).json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Get password stats error:', error);
    res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.INTERNAL_SERVER_ERROR
    });
  }
};