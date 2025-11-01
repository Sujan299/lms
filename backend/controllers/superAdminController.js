const SuperAdmin = require("../models/SuperAdmin");
const Authority = require("../models/Authority");
const Leave = require("../models/Leave");
const jwt = require("jsonwebtoken");
const { hashPassword, comparePassword } = require('../utils/password');
const { getPaginationMeta, buildSearchQuery } = require('../utils/pagination');

exports.superAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const admin = await SuperAdmin.findOne({ email });
    
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await comparePassword(password, admin.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { adminId: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    console.error("Super admin login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

exports.getSuperAdminProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await SuperAdmin.findById(decoded.adminId).select('-password');

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    res.json({
      success: true,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });
  } catch (error) {
    console.error("Get admin profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching admin data"
    });
  }
};

exports.getAuthorities = async (req, res) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['name', 'email', 'role']) : {};

    // Filter by role
    const roleFilter = req.query.role && req.query.role !== 'all'
      ? { role: req.query.role }
      : {};

    // Filter by status (if we add isActive field later)
    const query = {
      ...searchQuery,
      ...roleFilter
    };

    const authorities = await Authority.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Authority.countDocuments(query);
    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      authorities,
      pagination
    });
  } catch (error) {
    console.error("Get authorities error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch authorities"
    });
  }
};

exports.createAuthority = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and role are required"
      });
    }

    // Check if authority exists
    const exists = await Authority.findOne({ email });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Authority with this email already exists"
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    const authority = await Authority.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      success: true,
      message: "Authority created successfully",
      authority: {
        _id: authority._id,
        name: authority.name,
        email: authority.email,
        role: authority.role
      }
    });
  } catch (error) {
    console.error("Create authority error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create authority"
    });
  }
};

exports.updateAuthority = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const authority = await Authority.findById(id);

    if (!authority) {
      return res.status(404).json({
        success: false,
        message: "Authority not found"
      });
    }

    // Update fields
    if (name) authority.name = name;
    if (email) {
      // Check if email is already taken by another authority
      const emailExists = await Authority.findOne({ email, _id: { $ne: id } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Email already taken"
        });
      }
      authority.email = email;
    }
    if (role) authority.role = role;
    if (password) {
      authority.password = await hashPassword(password);
    }

    await authority.save();

    res.json({
      success: true,
      message: "Authority updated successfully",
      authority: {
        _id: authority._id,
        name: authority.name,
        email: authority.email,
        role: authority.role
      }
    });
  } catch (error) {
    console.error("Update authority error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update authority"
    });
  }
};

exports.deleteAuthority = async (req, res) => {
  try {
    const { id } = req.params;

    const authority = await Authority.findByIdAndDelete(id);

    if (!authority) {
      return res.status(404).json({
        success: false,
        message: "Authority not found"
      });
    }

    res.json({
      success: true,
      message: "Authority deleted successfully"
    });
  } catch (error) {
    console.error("Delete authority error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete authority"
    });
  }
};

exports.blockAuthority = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    const authority = await Authority.findByIdAndUpdate(
      id,
      { isBlocked: isBlocked !== undefined ? isBlocked : true },
      { new: true }
    );

    if (!authority) {
      return res.status(404).json({
        success: false,
        message: "Authority not found"
      });
    }

    res.json({
      success: true,
      message: `Authority ${authority.isBlocked ? 'blocked' : 'unblocked'} successfully`,
      authority: {
        _id: authority._id,
        name: authority.name,
        email: authority.email,
        isBlocked: authority.isBlocked
      }
    });
  } catch (error) {
    console.error("Block authority error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update authority status"
    });
  }
};

exports.getAdminHistory = async (req, res) => {
  try {
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search
    const searchTerm = req.query.search || '';
    const searchQuery = searchTerm ? buildSearchQuery(searchTerm, ['name', 'leaveType', 'reason']) : {};

    // Status filter
    const statusFilter = req.query.status && req.query.status !== 'all'
      ? { status: req.query.status }
      : {};

    const query = {
      ...searchQuery,
      ...statusFilter
    };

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
    console.error("Get admin history error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch history"
    });
  }
};
