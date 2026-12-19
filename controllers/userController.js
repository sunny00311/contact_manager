const db = require("../config/dbconnect");
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv").config();
const { sendVerificationEmail } = require("../midlleware/mailer");
const registerUser = asyncHandler(async (req, res) => {
  console.log("req.body :>> ", req.body);
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error("All fields (username, email, password) are required");
    }
    const [existingUser] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (existingUser.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    function createEmailToken(userId) {
      return jwt.sign(
        { sub: userId, type: "email_verify" },
        process.env.JWT_EMAIL_SECRET,
        { expiresIn: "15m" },
      );
    }
    console.log("frdf");
    const sql =
      "INSERT INTO users (name, email, password, is_verified) VALUES (?,?,?,0)";

    const [result] = await db.query(
      "INSERT INTO users (name, email, password, is_verified) VALUES (?, ?, ?, 0)",
      [name, email, password],
    );

    // db.query(sql, [name, email, password], (err, results) => {
    //   if (err) throw err;
    //   console.log("User inserted successfully");
    // });
    const userId = result.insertId;
    const token = createEmailToken(userId);
    console.log("token :>> ", token);
    const link = `${
      process.env.APP_BASE_URL
    }/api/users/verify-email?token=${encodeURIComponent(token)}`;

    await sendVerificationEmail({ to: email, link });
    res
      .status(201)
      .redirect(
        `/signup?popMessage=${encodeURIComponent(
          "Registered. Check your email to verify.",
        )}`,
      );
  } catch (err) {
    console.error("register function err :", err);
  }
  // res.redirect("/");
});
// RESEND
const resendVerificationEmail = async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ message: "Email is required" });

  try {
    const [rows] = await db.query(
      "SELECT id, is_verified FROM users WHERE LOWER(email)=LOWER(?) LIMIT 1",
      [email],
    );

    if (!rows.length) {
      return res.status(404).json({ message: "No account with that email" });
    }

    const user = rows[0];

    if (user.is_verified === 1) {
      return res
        .status(400)
        .json({ message: "This account is already verified" });
    }

    function createEmailToken(userId) {
      return jwt.sign(
        { sub: userId, type: "email_verify" },
        process.env.JWT_EMAIL_SECRET,
        { expiresIn: "15m" },
      );
    }

    const token = createEmailToken(user.id);
    const link = `${
      process.env.APP_BASE_URL
    }/api/users/verify-email?token=${encodeURIComponent(token)}`;

    await sendVerificationEmail({ to: email, link });

    return res
      .status(200)
      .json({ message: "Verification email sent successfully" });
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .json({ message: "An internal server error occurred" });
  }
};
// VERIFY
const verifyEmail = async (req, res) => {
  const { token } = req.query || {};
  if (!token) return res.status(400).send("Missing token");

  try {
    const payload = jwt.verify(token, process.env.JWT_EMAIL_SECRET);
    if (payload.type !== "email_verify")
      return res.status(400).send("Invalid token type");

    try {
      const [rows] = await db.query(
        "SELECT id, is_verified FROM users WHERE id = ? LIMIT 1",
        [payload.sub],
      );
      if (!rows.length) return res.status(404).send("User not found");

      if (rows[0].is_verified)
        return res.status(200).send("Email aeady verified ✔");

      await db.query("UPDATE users SET is_verified = 1 WHERE id = ?", [
        payload.sub,
      ]);
      res.redirect(
        `/userlogin?type=success&popMessage=${encodlreURIComponent(
          "Email verified successfully!",
        )}`,
      );
    } finally {
      conn.release();
    }
  } catch (e) {
    console.error(e);
    if (e.name === "TokenExpiredError")
      return res.status(400).send("Link expired. Please request a new one.");
    return res.status(400).send("Invalid token");
  }
};

const loginUser = asyncHandler(async (req, res) => {
  const { email, password, mode } = req.body;
  const isWeb = mode === "web";

  if (!email || !password) {
    res.status(400);
    throw new Error("All fields (email, password) are required");
  }
  const user = await db.query("SELECT * FROM users WHERE email = ?", [email]);

  const u = user[0][0]; // keep your user[0][0] shape

  if (!u || password !== u.password) {
    return res.redirect(
      `/userlogin?popMessage=${encodeURIComponent("Please verify id or pass wrong")}`,
    );
  }

  const isVerified = Number(u.is_verified) === 1;

  // ✅ always generate token (web or api)
  const accessToken = jwt.sign(
    { user: { username: u.name, email: u.email, id: u.id } },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "4h" },
  );

  // set cookie only for web (api clients typically use the JSON token)
  if (isWeb) {
    res.cookie("token", accessToken, {
      httpOnly: true,
      secure: true, // set true in production with HTTPS
      sameSite: "Strict",
      maxAge: 60 * 60 * 1000, // 1h
    });
  }

  // final flow control
  switch (true) {
    // isWeb and verified
    case isWeb && isVerified:
      return res.redirect("/dashboard");

    // isWeb and not verified
    case isWeb && !isVerified:
      return res.redirect(
        `/userlogin?popMessage=${encodeURIComponent("Please verify email")}`,
      );

    // !web and not verified
    case !isWeb && !isVerified:
      return res.status(403).json({ message: "please verify email" });

    // !web and verified
    case !isWeb && isVerified:
      return res.status(200).json({ accessToken });

    // default -> credentials wrong (shouldn't reach here but safe)
    default:
      res.status(401);
      throw new Error("id or pass wrong");
  }
});

const currentUser = asyncHandler(async (req, res) => {
  const { id, email, username } = req.user;

  res.json({ email, username, id });
  // res.redirect("/");
});

module.exports = {
  registerUser,
  loginUser,
  currentUser,
  resendVerificationEmail,
  verifyEmail,
};
