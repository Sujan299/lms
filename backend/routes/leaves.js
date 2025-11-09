const express = require("express");
const router = express.Router();
const { 
  applyLeave, 
  getMyLeaves, 
  getLeaveStats, 
  getRecentLeaves,
  updateLeave,
  getApplicationsForAuthority,
  updateLeaveStatus,
  updateLeaveDates,
  getLeaveHistory
} = require("../controllers/leaveController");
const { authenticate, requireStudent, requireAuthority } = require("../middleware/auth");

router.post("/apply", authenticate, requireStudent, applyLeave);
router.get("/my-leaves", authenticate, requireStudent, getMyLeaves);
router.get("/stats", authenticate, requireStudent, getLeaveStats);
router.get("/recent", authenticate, requireStudent, getRecentLeaves);
router.put("/update/:leaveId", authenticate, requireStudent, updateLeave);
router.get("/history", authenticate, requireStudent, getLeaveHistory);

router.get("/authority-applications", authenticate, requireAuthority, getApplicationsForAuthority);
router.patch("/update-status/:leaveId", authenticate, requireAuthority, updateLeaveStatus);
router.patch("/update-dates/:leaveId", authenticate, requireAuthority, updateLeaveDates);
router.get("/authority-history", authenticate, requireAuthority, getLeaveHistory);

module.exports = router;
