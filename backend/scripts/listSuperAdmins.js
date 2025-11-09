
require('dotenv').config();
const mongoose = require('mongoose');
const SuperAdmin = require('../models/SuperAdmin');
const connectDB = require('../config/database');

const listSuperAdmins = async () => {
  try {
    await connectDB();

    const admins = await SuperAdmin.find().select('name email createdAt');

    if (admins.length === 0) {
      console.log('📭 No super admins found');
      process.exit(0);
    }

    
    admins.forEach((admin, index) => {
    });

    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

listSuperAdmins();

