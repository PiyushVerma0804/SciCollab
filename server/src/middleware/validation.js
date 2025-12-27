import { body, param, validationResult } from 'express-validator';

/**
 * Middleware to handle validation errors
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  
  next();
};

/**
 * Validation rules for user registration
 */
export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  handleValidationErrors
];

/**
 * Validation rules for user login
 */
export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
  
  handleValidationErrors
];

/**
 * Validation rules for session creation
 */
export const validateCreateSession = [
  body('name')
    .trim()
    .notEmpty().withMessage('Session name is required')
    .isLength({ max: 100 }).withMessage('Session name must be less than 100 characters'),
  
  body('fileId')
    .notEmpty().withMessage('File ID is required')
    .isMongoId().withMessage('Invalid file ID format'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  handleValidationErrors
];

/**
 * Validation rules for annotation creation
 */
export const validateCreateAnnotation = [
  body('coords.x')
    .notEmpty().withMessage('X coordinate is required')
    .isNumeric().withMessage('X must be a number'),
  
  body('coords.y')
    .notEmpty().withMessage('Y coordinate is required')
    .isNumeric().withMessage('Y must be a number'),
  
  body('coords.z')
    .notEmpty().withMessage('Z coordinate is required')
    .isNumeric().withMessage('Z must be a number'),
  
  body('text')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Text must be less than 1000 characters'),
  
  body('color')
    .optional()
    .matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Color must be a valid hex color'),
  
  body('type')
    .optional()
    .isIn(['point', 'area', 'measurement', 'note']).withMessage('Invalid annotation type'),
  
  handleValidationErrors
];

/**
 * Validation for MongoDB ObjectId params
 */
export const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId().withMessage(`Invalid ${paramName} format`),
  
  handleValidationErrors
];

export default {
  validateRegister,
  validateLogin,
  validateCreateSession,
  validateCreateAnnotation,
  validateObjectId,
  handleValidationErrors
};
