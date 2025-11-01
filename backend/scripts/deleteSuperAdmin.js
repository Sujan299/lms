/**
 * Script to delete a super admin by email
 * Run this with: node backend/scripts/deleteSuperAdmin.js <email>
 * Or: npm run delete-admin <email>
 */

require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const connectDB = require('../config/database');

const deleteSuperAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    // Get email from command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      console.error('❌ Error: Email is required');
      console.log('\nUsage:');
      console.log('  node scripts/deleteSuperAdmin.js <email>');
      console.log('  npm run delete-admin <email>');
      console.log('\nExample:');
      console.log('  node scripts/deleteSuperAdmin.js sujan4321@gmail.com');
      process.exit(1);
    }

    const email = args[0];

    // Find super admin by email
    const admin = await SuperAdmin.findOne({ email });
    
    if (!admin) {
      console.log(`❌ Super admin with email "${email}" not found`);
      process.exit(1);
    }

    // Delete super admin
    await SuperAdmin.findByIdAndDelete(admin._id);

    console.log('\n✅ Super admin deleted successfully!');
    console.log('   Email:', email);
    console.log('   Name:', admin.name);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error deleting super admin:', error.message);
    process.exit(1);
  }
};

// Run the script
deleteSuperAdmin();

