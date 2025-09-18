export const MESSAGES = {
  // Success messages
  USER_REGISTERED: 'User registered successfully',
  USER_LOGGED_IN: 'Login successful',
  PROFILE_UPDATED: 'Profile updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  ACCOUNT_DELETED: 'Account deleted successfully',
  PASSWORD_CREATED: 'Password entry created successfully',
  PASSWORD_UPDATED: 'Password entry updated successfully',
  PASSWORD_DELETED: 'Password entry deleted successfully',
  PASSWORDS_BULK_DELETED: 'Selected passwords deleted successfully',

  // Error messages
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'User with this email already exists',
  UNAUTHORIZED: 'Access denied. No token provided',
  FORBIDDEN: 'Access denied. Insufficient permissions',
  TOKEN_EXPIRED: 'Token expired. Please login again',
  INVALID_TOKEN: 'Invalid token',
  PASSWORD_NOT_FOUND: 'Password entry not found',
  INVALID_PASSWORD: 'Current password is incorrect',
  WEAK_PASSWORD: 'Password does not meet security requirements',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later',
  ROUTE_NOT_FOUND: 'Route not found',

  // Validation messages
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Please provide a valid email',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters long',
  PASSWORD_STRENGTH: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
} as const;