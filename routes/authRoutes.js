const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  verifyEmail 
} = require("../controllers/authController");
const { forgotPassword } = require("../controllers/authController");
const { resetPassword } = require("../controllers/authController");
const { logoutUser } = require("../controllers/authController");

// Routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/logout", logoutUser);
router.get("/verify/:token", verifyEmail);


module.exports = router;
