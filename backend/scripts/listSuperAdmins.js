/**
 * Script to list all super admins
 * Run this with: node backend/scripts/listSuperAdmins.js
 * Or: npm run list-admins
 */

require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const connectDB = require('../config/database');

const listSuperAdmins = async () => {
  try {
    // Connect to database
    await connectDB();

    // Get all super admins
    const admins = await SuperAdmin.find().select('name email createdAt');

    if (admins.length === 0) {
      console.log('📭 No super admins found');
      process.exit(0);
    }

    console.log(`\n👑 Found ${admins.length} super admin(s):\n`);
    
    admins.forEach((admin, index) => {
      console.log(`${index + 1}. Name: ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Created: ${new Date(admin.createdAt).toLocaleString()}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error listing super admins:', error.message);
    process.exit(1);
  }
};

// Run the script
listSuperAdmins();

