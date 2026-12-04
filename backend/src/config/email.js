const nodemailer = require('nodemailer');

function createTransport() {
  const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
  const SMTP_PORT = process.env.SMTP_PORT || '587';
  const SMTP_USER = process.env.SMTP_USER || 'tribal2006chief@gmail.com';
  const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
  const SMTP_SECURE = process.env.SMTP_SECURE;
  if (!SMTP_PASSWORD) {
    const error = new Error('Email delivery is not configured. Set SMTP_PASSWORD to the Gmail app password.');
    error.status = 503;
    throw error;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
  });
}

async function sendOtpEmail({ to, otp, purpose }) {
  const transport = createTransport();
  const isVerification = purpose === 'verify';
  const subject = isVerification ? 'Verify your Paltan Ink email' : 'Your Paltan Ink password reset code';
  const heading = isVerification ? 'Verify your email address' : 'Reset your password';
  const from = process.env.SMTP_FROM || `Paltan Ink <${process.env.SMTP_USER || 'tribal2006chief@gmail.com'}>`;

  await transport.sendMail({
    from,
    to,
    subject,
    text: `${heading}\n\nYour one-time code is ${otp}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;background:#061b47;color:#d6e4ff;padding:32px;border-radius:16px"><h1 style="color:#ffe285">${heading}</h1><p>Enter this one-time code in Paltan Ink:</p><div style="font-size:32px;letter-spacing:10px;font-weight:bold;color:#f2c94c">${otp}</div><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p></div>`
  });
}

module.exports = { sendOtpEmail };
