

const crypto = require('crypto');

const SALT_LENGTH = 16;
const ITERATIONS = 10000;
const HASH_LENGTH = 64;
const DIGEST = 'sha512';

/**
 * Hash a plain text password
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password with salt (format: hash:salt)
 */
const hashPassword = async (password) => {
  try {
    // Generate a random salt
    const salt = crypto.randomBytes(SALT_LENGTH).toString('hex');
    
    // Hash the password with the salt
    const hash = crypto.pbkdf2Sync(
      password,
      salt,
      ITERATIONS,
      HASH_LENGTH,
      DIGEST
    ).toString('hex');

    // Return the hash and salt combined
    return `${hash}:${salt}`;
  } catch (error) {
    throw new Error('Password hashing failed');
  }
};

/**
 * Compare a plain text password with a stored hash
 * @param {string} plainPassword - Plain text password to verify
 * @param {string} storedHash - Previously hashed password (format: hash:salt)
 * @returns {Promise<boolean>} True if passwords match
 */
const comparePassword = async (plainPassword, storedHash) => {
  try {
    const [originalHash, salt] = storedHash.split(':');

    const hash = crypto.pbkdf2Sync(
      plainPassword,
      salt,
      ITERATIONS,
      HASH_LENGTH,
      DIGEST
    ).toString('hex');

    return hash === originalHash;
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

module.exports = {
  hashPassword,
  comparePassword
};

