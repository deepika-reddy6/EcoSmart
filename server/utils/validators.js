/**
 * Email validation regex
 */
const EMAIL_REGEX = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

/**
 * Validates Registration payload
 * @param {Object} input - { name, email, password, role }
 * @returns {Object} { isValid: boolean, message: string }
 */
export const validateRegisterInput = ({ name, email, password, role }) => {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { isValid: false, message: 'Please enter a valid name' };
  }

  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return { isValid: false, message: 'Please enter a valid email address' };
  }

  if (!password || password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }

  if (role && !['citizen', 'admin', 'worker'].includes(role)) {
    return { isValid: false, message: 'Invalid user role specified. Allowed roles: citizen, admin, worker' };
  }

  return { isValid: true, message: '' };
};

/**
 * Validates Login payload
 * @param {Object} input - { email, password }
 * @returns {Object} { isValid: boolean, message: string }
 */
export const validateLoginInput = ({ email, password }) => {
  if (!email || !EMAIL_REGEX.test(email.trim())) {
    return { isValid: false, message: 'Please enter a valid email address' };
  }

  if (!password) {
    return { isValid: false, message: 'Please enter your password' };
  }

  return { isValid: true, message: '' };
};
