const nodemailer = require("nodemailer");
require("dotenv").config();

async function makeTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false for 587
    auth: {
      user: process.env.SMTP_USER, // your Gmail address
      pass: process.env.SMTP_PASS, // the App Password (not your login pwd)
    },
  });
}

async function sendVerificationEmail({ to, link }) {
  try {
    const transporter = await makeTransport();
    const info = await transporter.sendMail({
      from: `"Acme App" <${process.env.SMTP_USER}>`, // must be your Gmail
      to,
      subject: "Verify your email",
      html: `
      <p>Welcome! Please verify your email:</p>
      <p><a href="${link}">${link}</a></p>
      <p>This link expires in 15 minutes.</p>
    `,
    });

    console.log("Sent:", info.messageId);
  } catch (err) {
    console.log("err :>> ", err);
  }
}

async function sendPasswordResetEmail({ to, link }) {
  try {
    const transporter = await makeTransport();

    const info = await transporter.sendMail({
      from: `"EASE contact" <${process.env.SMTP_USER}>`,
      to,
      subject: "Reset Your Password",
      html: `
        <h2>Password Reset Request</h2>

        <p>We received a request to reset your password.</p>

        <p>
          <a href="${link}">
            Reset Password
          </a>
        </p>

        <p>This link expires in <strong>15 minutes</strong>.</p>

        <p>If you did not request a password reset, you can safely ignore this email.</p>
      `,
    });

    console.log("Password reset email sent:", info.messageId);
  } catch (err) {
    console.error(err);
  }
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};
