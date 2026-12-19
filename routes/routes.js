const express = require("express");
const router = express.Router();
const validateToken = require("../midlleware/verifyToken");
const multer = require("multer");
const uploadhandler = require("../controllers/uploadcontroller");
const db = require("../config/dbconnect");
const { upload } = require("../midlleware/importhandler");
const exporthandler = require("../controllers/export");
const {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
  importConatcs,
} = require("../controllers/contactController");
const { currentUser } = require("../controllers/userController");

router.use(validateToken);
router.get("/export", exporthandler);
router.route("/").get(getContacts).post(createContact);
router.route("/:id").get(getContact).put(updateContact).delete(deleteContact);
router.post("/import", upload.single("file"), uploadhandler);

module.exports = router;
