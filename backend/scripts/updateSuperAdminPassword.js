require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const { hashPassword } = require('../utils/password');
const connectDB = require('../config/database');

const updateSuperAdminPassword = async () => {
  try {
    await connectDB();

    const args = process.argv.slice(2);
    
    if (args.length < 2) {
      process.exit(1);
    }

    const email = args[0];
    const newPassword = args[1];

    if (newPassword.length < 6) {
      process.exit(1);
    }

    const admin = await SuperAdmin.findOne({ email });
    
    if (!admin) {
      process.exit(1);
    }

    const hashedPassword = await hashPassword(newPassword);

    admin.password = hashedPassword;
    await admin.save();

    
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

updateSuperAdminPassword();

