
require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const connectDB = require('../config/database');

const deleteSuperAdmin = async () => {
  try {
    await connectDB();

    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      process.exit(1);
    }

    const email = args[0];

    const admin = await SuperAdmin.findOne({ email });
    
    if (!admin) {
      process.exit(1);
    }

    await SuperAdmin.findByIdAndDelete(admin._id);
    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

deleteSuperAdmin();

