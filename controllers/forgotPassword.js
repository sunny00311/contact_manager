const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const db = require("../config/dbconnect");
const { sendPasswordResetEmail } = require("../midlleware/mailer");

const Linksend = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    // Find user
    const [users] = await db.query(
      "SELECT id, email, reset_version FROM users WHERE email = ? LIMIT 1",
      [email],
    );

    // Always return the same response
    // Prevents email enumeration.
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with that email, a password reset link has been sent.",
      });
    }

    const user = users[0];

    const token = jwt.sign(
      {
        uid: user.id,
        rv: user.reset_version,
        purpose: "password-reset",
      },
      process.env.JWT_EMAIL_SECRET,
      {
        expiresIn: "15m",
      },
    );

    const link = `${process.env.APP_BASE_URL}/api/users/forgot-password?token=${token}`;
    await sendPasswordResetEmail({
      to: user.email,
      link,
    });
    console.log("link :>> ", link);
    return res
      .status(200)
      .redirect(
        `/userlogin?type=success&popMessage=${encodeURIComponent("password reset link has been sent")}`,
      );
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

const Linkverify = async (req, res) => {
  try {
    console.log("hoii");
    const { token, password, confirmPassword } = req.body;
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }
    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and password are required.",
      });
    }
    console.log("token :>> ", token);
    // Verify JWT
    const payload = jwt.verify(token, process.env.JWT_EMAIL_SECRET);

    if (payload.purpose !== "password-reset") {
      return res.status(400).json({
        success: false,
        message: "Invalid token.",
      });
    }

    // Fetch latest reset_version
    const [users] = await db.query(
      "SELECT id, reset_version FROM users WHERE id = ? LIMIT 1",
      [payload.uid],
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid token.",
      });
    }

    const user = users[0];

    if (user.reset_version !== payload.rv) {
      return res.status(400).json({
        success: false,
        message: "This reset link has already been used.",
      });
    }

    await db.query(
      `
            UPDATE users
            SET
                password = ?,
                reset_version = reset_version + 1
            WHERE id = ?
            `,
      [password, user.id],
    );

    return res.status(200).json({
      success: true,
      message: "Password reset successful.",
    });
  } catch (err) {
    if (
      err instanceof jwt.TokenExpiredError ||
      err instanceof jwt.JsonWebTokenError
    ) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid or has expired.",
      });
    }

    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

const newpassword = async (req, res) => {
  try {
    const token = req.query.token;
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Invalid link.",
      });
    }
    const payload = jwt.verify(token, process.env.JWT_EMAIL_SECRET);
    if (!payload) {
      return res.status(400).json({
        success: false,
        message: "Link is expired.",
      });
    }

    res.render("newPassword", {
      token,
    });
  } catch (error) {}
};

module.exports = {
  Linksend,
  Linkverify,
  newpassword,
};
