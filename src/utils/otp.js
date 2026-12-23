const crypto = require('crypto')

/**
 * Generate a cryptographically secure numeric OTP.
 * @param {number} length - number of digits (default 6)
 * @returns {string} OTP as a string (keeps leading digits intact)
 */
const generateOtp = (length = 6) => {
    const min = 10 ** (length - 1)
    const max = 10 ** length
    return crypto.randomInt(min, max).toString()
}

module.exports = { generateOtp }
