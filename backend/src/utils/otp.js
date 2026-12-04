const crypto = require('crypto');
const bcrypt = require('bcryptjs');

function createOtp() {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
}

async function hashOtp(otp) {
  return bcrypt.hash(String(otp), 10);
}

async function verifyOtp(otp, expectedHash) {
  if (!expectedHash || !/^\d{6}$/.test(String(otp))) return false;
  return bcrypt.compare(String(otp), expectedHash);
}

module.exports = { createOtp, hashOtp, verifyOtp };
