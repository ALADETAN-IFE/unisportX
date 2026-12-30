const mongoose = require('mongoose');
require("dotenv").config();
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('MongoDB Connected...');
  } catch (err) {
    logger.error("DB ERROR", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;