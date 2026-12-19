const express = require("express");
const db = require("../config/dbconnect");
const { logout } = require("../controllers/uiController");
const validateToken = require("../midlleware/verifyToken");
const router = express.Router();
const asyncHandler = require("express-async-handler");
const { log } = require("async");

router.get("/", (req, res) => {
  res.render("home");
});
router.get("/userlogin", (req, res) => {
  res.render("login");
});
router.get("/signup", (req, res) => {
  res.render("signup");
});
router.get(
  "/dashboard",
  validateToken,
  asyncHandler(async (req, res) => {
    const userId = req.user.id; // Using id from req.user

    try {
      const [results] = await db.query(
        "SELECT * FROM contacts WHERE user_id = ?",
        [userId],
      );

      res.render("dashboard", {
        user: req.user,
        contacts: results,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).send("Dastabase error");
    }
  }),
);

router.get("/createConact", validateToken, (req, res) => {
  res.render("createcontact", { user_id: req.user });
});
router.get("/uploadContact", validateToken, (req, res) => {
  res.render("uploadContact", { user: req.user });
});
router.get("/forgot", (req, res) => {
  res.render("forgotpassword");
});
router.get("/logout", logout);

module.exports = router;
