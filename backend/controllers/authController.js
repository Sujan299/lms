const User = require("../models/User");
const Authority = require("../models/Authority");
const jwt = require("jsonwebtoken");
const cloudinary = require('../config/cloudinary');
const { hashPassword, comparePassword } = require('../utils/password');
const { authenticate } = require('../middleware/auth');

// Utility to generate random 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.registerUser = async (req, res) => {
  try {
    const { name, className, rollNumber, phone, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: "User with this email already exists" 
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Upload image to cloudinary if present
    let profileImage = {};
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'leave_management_system/profiles',
          transformation: [{ width: 500, height: 500, crop: 'limit' }]
        });
        profileImage = {
          url: result.secure_url,
          publicId: result.public_id
        };
      } catch (uploadError) {
        console.error("Image upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload profile image"
        });
      }
    }

    const otp = generateOtp();
    
    // Create new user
    const user = new User({
      name,
      className,
      rollNumber,
      phone,
      email,
      password: hashedPassword,
      profileImage,
      otp
    });

    await user.save();

    // Return OTP in response (in production, send via email/SMS)
    res.status(201).json({ 
      success: true, 
      message: "Registration successful. Please verify your email with the OTP sent.",
      otp: otp // For development - remove in production
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Registration failed",
      error: error.message 
    });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      });
    }

    // Verify user
    user.verified = true;
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      token,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        className: user.className,
        rollNumber: user.rollNumber
      }
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({
      success: false,
      message: "Verification failed"
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Check if verified
    if (!user.verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Login success
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        className: user.className,
        rollNumber: user.rollNumber,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -otp');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({ 
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        className: user.className,
        rollNumber: user.rollNumber,
        email: user.email,
        profileImage: user.profileImage,
        phone: user.phone,
        verified: user.verified
      }
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user data"
    });
  }
};

exports.authorityLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find authority by email
    const authority = await Authority.findOne({ email });
    if (!authority) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Check password
    const isPasswordValid = await comparePassword(password, authority.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { authorityId: authority._id, role: authority.role, name: authority.name },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      authority: {
        _id: authority._id,
        name: authority.name,
        email: authority.email,
        role: authority.role
      }
    });
  } catch (error) {
    console.error("Authority login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

exports.getAuthorityProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const authority = await Authority.findById(decoded.authorityId).select('-password');

    if (!authority) {
      return res.status(404).json({
        success: false,
        message: "Authority not found"
      });
    }

    res.json({
      success: true,
      authority: {
        _id: authority._id,
        name: authority.name,
        email: authority.email,
        role: authority.role
      }
    });
  } catch (error) {
    console.error("Get authority error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching authority data"
    });
  }
};
