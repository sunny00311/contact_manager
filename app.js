const express = require("express");
const app = express();
const dotenv = require("dotenv").config();
const contactRoutes = require("./routes/routes");
const userRoutes = require("./routes/userRoutes");
const uiRoutes = require("./routes/uiRoutes");
const multer = require("multer");
const storage = multer.diskStorage(
  (req, file, cb) => {
    return cb(null, "./uploads");
  },
  (req, file, cb) => {
    const filename = `${Date.now()}-${file.orginalname}`;
    return cb(null, filename);
  },
);

const upload = multer(storage);

const cookieParser = require("cookie-parser");
const path = require("path");

const errorHandler = require("./midlleware/errorHandler");

const { trace } = require("console");
const { takeCoverage } = require("v8");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));
app.use(express.static("views"));

// app.use(expressLayouts);
// app.set("layout", "layout");
app.use("/api/contacts", contactRoutes);
app.use("/api/users", userRoutes);
app.use("/", uiRoutes);
app.use(errorHandler);
const redirectUnknownRoutes = (req, res) => {
  if (req.cookies.token) {
    return res.redirect("/dashboard");
  }
  // console.log("route middleware called");
  return res.redirect("/login");
};

app.use(redirectUnknownRoutes);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
