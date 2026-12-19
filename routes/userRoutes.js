const express = require("express");
const {
  registerUser,
  currentUser,
  loginUser,
  resendVerificationEmail,
  verifyEmail,
} = require("../controllers/userController");
const validateToken = require("../midlleware/verifyToken");
const { log } = require("async");
const forgotPassword = require("../controllers/forgotPassword.js");
const router = express.Router();
router.route("/register").post(registerUser);

router.route("/login").post(loginUser);

router
  .route("/resend-verification")
  .post(resendVerificationEmail)
  .get((req, res) => {
    z;
  });
router.get("/verify-email", verifyEmail);
router
  .route("/forgot-password")
  .post(forgotPassword.Linksend)
  .put(forgotPassword.Linkverify)
  .get(forgotPassword.newpassword);

module.exports = router;
