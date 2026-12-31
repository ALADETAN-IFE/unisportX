/**
 * @module models/User
 * @description Mongoose User schema with bcrypt password hashing and hidden sensitive fields.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    select: false,
    required: function() {
      return !this.googleId; // Password only required if not a Google user
    },
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  bio: {
    type: String,
    default: '',
    maxlength: 300
  },
  faculty: {
    type: String,
    default: '',
    maxlength: 100
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String,
    select: false,
    default: undefined
  },
  verificationTokenExpires: {
    type: Date,
    default: undefined
  },
  resetPasswordToken: {
    type: String,
    select: false,
    default: undefined
  },
  resetPasswordExpires: {
    type: Date,
    default: undefined
  },
  isActive: {
    type: Boolean,
    default: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
},{ timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('User', userSchema);
