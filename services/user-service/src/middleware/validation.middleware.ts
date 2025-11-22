import { Request, Response, NextFunction } from 'express';

/**
 * Email validation regex
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  return EMAIL_REGEX.test(email);
};

/**
 * Sanitize string input
 */
export const sanitizeString = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};

/**
 * Validate registration input
 */
export const validateRegistration = (req: Request, res: Response, next: NextFunction): void => {
  const { email, password, nickname } = req.body;

  const errors: string[] = [];

  // Validate email
  if (!email) {
    errors.push('Email is required');
  } else if (!isValidEmail(email)) {
    errors.push('Invalid email format');
  }

  // Validate password
  if (!password) {
    errors.push('Password is required');
  } else if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  // Validate nickname
  if (!nickname) {
    errors.push('Nickname is required');
  } else if (nickname.length < 2) {
    errors.push('Nickname must be at least 2 characters long');
  } else if (nickname.length > 100) {
    errors.push('Nickname must not exceed 100 characters');
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors,
    });
    return;
  }

  // Sanitize inputs
  req.body.email = sanitizeString(email.toLowerCase());
  req.body.nickname = sanitizeString(nickname);

  next();
};

/**
 * Validate login input
 */
export const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
  const { email, password } = req.body;

  const errors: string[] = [];

  // Validate email
  if (!email) {
    errors.push('Email is required');
  } else if (!isValidEmail(email)) {
    errors.push('Invalid email format');
  }

  // Validate password
  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors,
    });
    return;
  }

  // Sanitize email
  req.body.email = sanitizeString(email.toLowerCase());

  next();
};

/**
 * Validate profile update input
 */
export const validateProfileUpdate = (req: Request, res: Response, next: NextFunction): void => {
  const { nickname, language } = req.body;

  const errors: string[] = [];

  // Validate nickname if provided
  if (nickname !== undefined) {
    if (typeof nickname !== 'string') {
      errors.push('Nickname must be a string');
    } else if (nickname.length < 2) {
      errors.push('Nickname must be at least 2 characters long');
    } else if (nickname.length > 100) {
      errors.push('Nickname must not exceed 100 characters');
    }
  }

  // Validate language if provided
  if (language !== undefined) {
    if (typeof language !== 'string') {
      errors.push('Language must be a string');
    } else if (language.length !== 2) {
      errors.push('Language must be a 2-character ISO code (e.g., en, ar)');
    }
  }

  if (errors.length > 0) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: errors,
    });
    return;
  }

  // Sanitize inputs
  if (nickname) req.body.nickname = sanitizeString(nickname);
  if (language) req.body.language = sanitizeString(language.toLowerCase());

  next();
};
