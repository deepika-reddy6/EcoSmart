import jwt from 'jsonwebtoken';

/**
 * Generates a JSON Web Token (JWT) signed with the server secret
 * @param {string} id - The MongoDB User ID
 * @returns {string} Signed JWT token string
 */
const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'ecosmart_jwt_dev_secret_key_change_in_production_2026';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d', // Token expires in 30 days
  });
};

export default generateToken;
