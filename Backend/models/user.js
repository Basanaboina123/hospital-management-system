let mongoose = require('mongoose');

/**
 * Central User Schema for Authentication and Authorization.
 * Handles roles and login credentials for all system users.
 */
const userSchema = new mongoose.Schema({
  name: String,
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  // Role-based Access Control (RBAC)
  role: { 
    type: String, 
    enum: ['admin', 'doctor', 'receptionist', 'patient'], 
    default: 'patient' 
  },
  otp: String, // Temporary field for password reset or verification
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);