const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const { registerUser, verifyOtp, login, getMe, authorityLogin, getAuthorityProfile } = require("../controllers/authController");
const { authenticate, requireStudent, requireAuthority } = require("../middleware/auth");

// Public routes
router.post("/register", upload.single('profileImage'), registerUser);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/authority-login", authorityLogin);

// Protected routes
router.get("/me", authenticate, requireStudent, getMe);
router.get("/authority-profile", authenticate, requireAuthority, getAuthorityProfile);

module.exports = router;
