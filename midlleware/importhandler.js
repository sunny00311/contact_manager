const multer = require("multer");

const upload = multer({
 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // optional size limit
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith(".vcf")) {
      cb(null, true); // accept
    } else {
      cb(new Error("Only .vcf files are allowed")); // reject
    }
  },
});

module.exports = {  upload };
