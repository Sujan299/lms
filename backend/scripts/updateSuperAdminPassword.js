/**
 * Script to update super admin password
 * Run this with: node backend/scripts/updateSuperAdminPassword.js <email> <newPassword>
 * Or: npm run update-admin-password <email> <newPassword>
 */

require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const { hashPassword } = require('../utils/password');
const connectDB = require('../config/database');

const updateSuperAdminPassword = async () => {
  try {
    // Connect to database
    await connectDB();

    // Get email and password from command line arguments
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
      console.error('❌ Error: Email and password are required');
      console.log('\nUsage:');
      console.log('  node scripts/updateSuperAdminPassword.js <email> <newPassword>');
      console.log('  npm run update-admin-password <email> <newPassword>');
      console.log('\nExample:');
      console.log('  node scripts/updateSuperAdminPassword.js sujan4321@gmail.com newPassword123');
      process.exit(1);
    }

    const email = args[0];
    const newPassword = args[1];

    if (newPassword.length < 6) {
      console.error('❌ Error: Password must be at least 6 characters long');
      process.exit(1);
    }

    // Find super admin by email
    const admin = await SuperAdmin.findOne({ email });
    
    if (!admin) {
      console.log(`❌ Super admin with email "${email}" not found`);
      process.exit(1);
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    admin.password = hashedPassword;
    await admin.save();

    console.log('\n✅ Super admin password updated successfully!');
    console.log('   Email:', email);
    console.log('   Name:', admin.name);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating super admin password:', error.message);
    process.exit(1);
  }
};

// Run the script
updateSuperAdminPassword();

