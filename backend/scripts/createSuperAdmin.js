/**
 * Script to create the first super admin
 * Run this with: node backend/scripts/createSuperAdmin.js
 * Or: npm run create-admin
 */

require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const { hashPassword } = require('../utils/password');
const connectDB = require('../config/database');

const createSuperAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    // Get admin details from command line arguments or use defaults
    const args = process.argv.slice(2);
    let name, email, password;

    // Determine email to check
    let emailToCheck;
    if (args.length >= 3) {
      emailToCheck = args[1];
    } else {
      emailToCheck = process.env.SUPER_ADMIN_EMAIL || 'admin@admin.com';
    }

    // Check if super admin with this email already exists
    const existingAdmin = await SuperAdmin.findOne({ email: emailToCheck });
    
    if (existingAdmin) {
      console.log('\n⚠️  Super admin already exists!');
      console.log('   Existing admin email:', existingAdmin.email);
      console.log('   Existing admin name:', existingAdmin.name);
      console.log('\n💡 Options:');
      console.log('   1. Delete existing admin: npm run delete-admin <email>');
      console.log('   2. Update password: npm run update-admin-password <email> <newPassword>');
      console.log('   3. List all admins: npm run list-admins');
      console.log('   4. Create with different email\n');
      process.exit(0);
    }

    if (args.length >= 3) {
      name = args[0];
      email = args[1];
      password = args[2];
    } else {
      // Use default values for first admin
      name = process.env.SUPER_ADMIN_NAME || 'Super Admin';
      email = process.env.SUPER_ADMIN_EMAIL || 'admin@admin.com';
      password = process.env.SUPER_ADMIN_PASSWORD || 'admin123';
      
      console.log('📝 Creating super admin with default credentials:');
      console.log('   Name:', name);
      console.log('   Email:', email);
      console.log('   Password:', password);
      console.log('\n⚠️  IMPORTANT: Change the default password after first login!');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create super admin
    const superAdmin = new SuperAdmin({
      name,
      email,
      password: hashedPassword
    });

    await superAdmin.save();

    console.log('\n✅ Super admin created successfully!');
    console.log('   Name:', superAdmin.name);
    console.log('   Email:', superAdmin.email);
    console.log('   ID:', superAdmin._id);
    console.log('\n💡 You can now login at: http://localhost:5173/superadmin/login');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating super admin:', error.message);
    if (error.code === 11000) {
      console.error('   Email already exists. Please use a different email.');
    }
    process.exit(1);
  }
};

// Run the script
createSuperAdmin();

