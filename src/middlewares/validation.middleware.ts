import { body, query, param, ValidationChain } from 'express-validator';
import { MESSAGES } from '../constants/messages';

// Auth validations
export const validateRegister: ValidationChain[] = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .trim()
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
    .isEmail()
    .withMessage(MESSAGES.INVALID_EMAIL)
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage(MESSAGES.PASSWORD_MIN_LENGTH)
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage(MESSAGES.PASSWORD_STRENGTH)
];

export const validateLogin: ValidationChain[] = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
    .isEmail()
    .withMessage(MESSAGES.INVALID_EMAIL)
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
];

// User validations
export const validateUpdateProfile: ValidationChain[] = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage(MESSAGES.INVALID_EMAIL)
    .normalizeEmail()
];

export const validateChangePassword: ValidationChain[] = [
  body('currentPassword')
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD),
  
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage(MESSAGES.PASSWORD_MIN_LENGTH)
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage(MESSAGES.PASSWORD_STRENGTH)
];

// Password validations
export const validateCreatePassword: ValidationChain[] = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  
  body('username')
    .trim()
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD)
    .isLength({ max: 100 })
    .withMessage('Username cannot exceed 100 characters'),
  
  body('password')
    .notEmpty()
    .withMessage(MESSAGES.REQUIRED_FIELD),
  
  body('url')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid URL'),
  
  body('category')
    .isIn(['social_media', 'banking', 'email', 'work', 'shopping', 'entertainment', 'other'])
    .withMessage('Invalid category'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
];

export const validateUpdatePassword: ValidationChain[] = [
  param('id')
    .isMongoId()
    .withMessage('Invalid password ID'),
  
  ...validateCreatePassword.map(validation => validation.optional())
];

export const validatePasswordFilters: ValidationChain[] = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('category')
    .optional()
    .isIn(['social_media', 'banking', 'email', 'work', 'shopping', 'entertainment', 'other'])
    .withMessage('Invalid category'),
  
  query('passwordStrength')
    .optional()
    .isIn(['weak', 'medium', 'strong'])
    .withMessage('Invalid password strength'),
  
  query('sortBy')
    .optional()
    .isIn(['title', 'username', 'category', 'createdAt', 'updatedAt'])
    .withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order')
];