const Leave = require("../models/Leave");
const User = require("../models/User");
const { getPaginationMeta, buildSearchQuery } = require('../utils/pagination');
const { sortLeavesByPriority, getLeavePriority } = require('../utils/priority');

exports.applyLeave = async (req, res) => {
  try {
    const { confirmationCode, ...leaveData } = req.body;
    
    // Get userId from authenticated user (set by middleware)
    const userId = req.user?._id || req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Verify confirmation code
    if (confirmationCode !== "123456") {
      return res.status(400).json({
        success: false,
        message: "Invalid confirmation code"
      });
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Calculate priority
    const priority = getLeavePriority(leaveData.leaveType || leaveData.otherLeaveType);

    const leave = new Leave({
      ...leaveData,
      userId: userId,
      name: user.name,
      className: user.className,
      rollNumber: user.rollNumber,
      leaveType: leaveData.leaveType === "Other" ? leaveData.otherLeaveType : leaveData.leaveType,
      toWhom: leaveData.toWhom === "Other" ? leaveData.otherAuthority : leaveData.toWhom,
      confirmationCode,
      priority,
      status: "Pending",
      appliedAt: new Date()
    });

    await leave.save();
    
    res.status(201).json({
      success: true,
      message: "Leave application submitted successfully!",
      leave: {
        _id: leave._id,
        leaveType: leave.leaveType,
        fromDate: leave.fromDate,
        toDate: leave.toDate,
        status: leave.status
      }
    });
  } catch (error) {
    console.error("Apply Leave error:", error);
    res.status(500).json({
      success: false,
      message: `Failed to apply for leave: ${error.message}`
    });
  }
};

exports.getMyLeaves = async (req, res) => {
  try {
    // Get userId from authenticated user (set by middleware)
    const userId = req.user?._id || req.user?.id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['leaveType', 'reason', 'toWhom']) : {};

    // Filter by status
    const statusFilter = req.query.status && req.query.status !== 'all' 
      ? { status: req.query.status } 
      : {};

    // Build query
    const query = {
      userId,
      ...searchQuery,
      ...statusFilter
    };

    // Get leaves with pagination
    const leaves = await Leave.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('leaveType fromDate toDate status reason toWhom appliedAt priority createdAt');

    const total = await Leave.countDocuments(query);

    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      leaves: leaves.map(leave => ({
        id: leave._id,
        type: leave.leaveType,
        fromDate: leave.fromDate,
        toDate: leave.toDate,
        status: leave.status || "Pending",
        reason: leave.reason,
        authority: leave.toWhom,
        appliedAt: leave.appliedAt || leave.createdAt,
        priority: leave.priority,
        canEdit: leave.status === "Pending"
      })),
      pagination
    });
  } catch (error) {
    console.error("Get leaves error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch leaves"
    });
  }
};

exports.getLeaveStats = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const stats = {
      total: await Leave.countDocuments({ userId }),
      approved: await Leave.countDocuments({ userId, status: "Approved" }),
      pending: await Leave.countDocuments({ userId, status: "Pending" }),
      rejected: await Leave.countDocuments({ userId, status: "Rejected" })
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error("Get leave stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch leave statistics"
    });
  }
};

exports.getRecentLeaves = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const recentLeaves = await Leave.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('leaveType status toWhom createdAt fromDate toDate priority');

    res.json({
      success: true,
      leaves: recentLeaves
    });
  } catch (error) {
    console.error("Get recent leaves error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch recent leaves"
    });
  }
};

exports.updateLeave = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const userId = req.user?._id || req.user?.id;
    const updateData = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required"
      });
    }

    const leave = await Leave.findOne({ _id: leaveId, userId });

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found"
      });
    }

    // Only allow editing if status is Pending
    if (leave.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Cannot edit leave application after approval/rejection"
      });
    }

    // Update fields
    if (updateData.leaveType) {
      leave.leaveType = updateData.leaveType === "Other" ? updateData.otherLeaveType : updateData.leaveType;
      leave.priority = getLeavePriority(leave.leaveType);
    }
    if (updateData.fromDate) leave.fromDate = updateData.fromDate;
    if (updateData.toDate) leave.toDate = updateData.toDate;
    if (updateData.reason) leave.reason = updateData.reason;
    if (updateData.toWhom) {
      leave.toWhom = updateData.toWhom === "Other" ? updateData.otherAuthority : updateData.toWhom;
    }

    await leave.save();

    res.json({
      success: true,
      message: "Leave application updated successfully",
      leave
    });
  } catch (error) {
    console.error("Update leave error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update leave application"
    });
  }
};

exports.getApplicationsForAuthority = async (req, res) => {
  try {
    // Get authority name from authenticated user (set by middleware)
    const authorityName = req.user?.name;
    
    if (!authorityName) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['name', 'leaveType', 'reason', 'className', 'rollNumber']) : {};

    // Status filter
    const statusFilter = req.query.status && req.query.status !== 'all' 
      ? { status: req.query.status } 
      : {};

    // Priority filter
    const priorityFilter = req.query.priority 
      ? { priority: parseInt(req.query.priority) } 
      : {};

    // Build query
    const query = {
      toWhom: authorityName,
      ...searchQuery,
      ...statusFilter,
      ...priorityFilter
    };

    // Get leaves
    let leaves = await Leave.find(query)
      .sort({ priority: 1, createdAt: -1 }) // Sort by priority first, then date
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name className rollNumber email phone');

    const total = await Leave.countDocuments(query);

    const pagination = getPaginationMeta(page, limit, total);

    // Sort by priority
    leaves = sortLeavesByPriority(leaves);

    res.json({
      success: true,
      leaves: leaves.map(leave => ({
        _id: leave._id,
        name: leave.name,
        className: leave.className,
        rollNumber: leave.rollNumber,
        leaveType: leave.leaveType,
        fromDate: leave.fromDate,
        toDate: leave.toDate,
        reason: leave.reason,
        status: leave.status,
        priority: leave.priority,
        appliedAt: leave.appliedAt || leave.createdAt,
        userId: leave.userId,
        remarks: leave.remarks,
        reviewedAt: leave.reviewedAt,
        reviewedBy: leave.reviewedBy
      })),
      pagination
    });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications"
    });
  }
};

exports.updateLeaveStatus = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { status, remarks } = req.body;
    
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be 'Approved' or 'Rejected'"
      });
    }

    const leave = await Leave.findByIdAndUpdate(
      leaveId,
      { 
        status, 
        remarks,
        reviewedAt: new Date(),
        reviewedBy: req.user?._id || req.user?.name
      },
      { new: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found"
      });
    }

    res.json({
      success: true,
      message: `Leave application ${status.toLowerCase()} successfully`,
      leave
    });
  } catch (error) {
    console.error("Update leave status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update leave status"
    });
  }
};

exports.updateLeaveDates = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { fromDate, toDate } = req.body;

    if (!fromDate || !toDate) {
      return res.status(400).json({
        success: false,
        message: "Both fromDate and toDate are required"
      });
    }

    const leave = await Leave.findByIdAndUpdate(
      leaveId,
      { fromDate, toDate },
      { new: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found"
      });
    }

    res.json({
      success: true,
      message: "Leave dates updated successfully",
      leave
    });
  } catch (error) {
    console.error("Update leave dates error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update leave dates"
    });
  }
};

exports.getLeaveHistory = async (req, res) => {
  try {
    const userId = req.query.userId || req.user?._id;
    const authorityName = req.query.authorityName || req.user?.name;

    if (!userId && !authorityName) {
      return res.status(400).json({
        success: false,
        message: "User ID or Authority name is required"
      });
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['leaveType', 'reason', 'name']) : {};

    // Status filter
    const statusFilter = req.query.status && req.query.status !== 'all' 
      ? { status: req.query.status } 
      : {};

    // Build query
    const query = userId 
      ? { userId, ...searchQuery, ...statusFilter }
      : { toWhom: authorityName, ...searchQuery, ...statusFilter };

    // Get leaves
    const leaves = await Leave.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name className rollNumber email');

    const total = await Leave.countDocuments(query);
    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      leaves,
      pagination
    });
  } catch (error) {
    console.error("Get leave history error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch leave history"
    });
  }
};
