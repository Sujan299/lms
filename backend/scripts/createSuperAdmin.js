require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const { hashPassword } = require('../utils/password');
const connectDB = require('../config/database');

const createSuperAdmin = async () => {
  try {
    await connectDB();

    const args = process.argv.slice(2);
    let name, email, password;

    let emailToCheck;
    if (args.length >= 3) {
      emailToCheck = args[1];
    } else {
      emailToCheck = process.env.SUPER_ADMIN_EMAIL || 'admin@admin.com';
    }

    const existingAdmin = await SuperAdmin.findOne({ email: emailToCheck });
    
    if (existingAdmin) {
      process.exit(0);
    }

    if (args.length >= 3) {
      name = args[0];
      email = args[1];
      password = args[2];
    } else {
      name = process.env.SUPER_ADMIN_NAME || 'Super Admin';
      email = process.env.SUPER_ADMIN_EMAIL || 'admin@admin.com';
      password = process.env.SUPER_ADMIN_PASSWORD || 'admin123';
      
    }

    const hashedPassword = await hashPassword(password);

    const superAdmin = new SuperAdmin({
      name,
      email,
      password: hashedPassword
    });

    await superAdmin.save();

    
    process.exit(0);
  } catch (error) {
    if (error.code === 11000) {
    }
    process.exit(1);
  }
};

createSuperAdmin();

