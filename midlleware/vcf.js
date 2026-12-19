const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      file.mimetype === "text/vcard" ||
      file.mimetype === "text/x-vcard" ||
      file.originalname.toLowerCase().endsWith(".vcf");
    if (!ok) return cb(new Error("Please upload a .vcf file"));
    cb(null, true);
  },
});

// EXPORT the middleware function itself
module.exports = upload.single("vcf");
