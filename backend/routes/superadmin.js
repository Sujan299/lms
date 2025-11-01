const express = require("express");
const router = express.Router();
const {
  superAdminLogin,
  getSuperAdminProfile,
  getAuthorities,
  createAuthority,
  updateAuthority,
  deleteAuthority,
  blockAuthority,
  getAdminHistory
} = require("../controllers/superAdminController");
const { authenticate, requireSuperAdmin } = require("../middleware/auth");

// Public routes
router.post("/login", superAdminLogin);

// Protected routes
router.get("/profile", authenticate, requireSuperAdmin, getSuperAdminProfile);
router.get("/authorities", authenticate, requireSuperAdmin, getAuthorities);
router.post("/authorities", authenticate, requireSuperAdmin, createAuthority);
router.put("/authorities/:id", authenticate, requireSuperAdmin, updateAuthority);
router.delete("/authorities/:id", authenticate, requireSuperAdmin, deleteAuthority);
router.patch("/authorities/:id/block", authenticate, requireSuperAdmin, blockAuthority);
router.get("/history", authenticate, requireSuperAdmin, getAdminHistory);

module.exports = router;
