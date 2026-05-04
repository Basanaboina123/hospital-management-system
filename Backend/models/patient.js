let mongoose = require('mongoose');

/**
 * Schema for Patient profiles.
 * Stores comprehensive medical and contact information.
 */
let patientSchema = new mongoose.Schema({
    // Link to the main authentication User record
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    bloodgroup: { type: String, required: true },
    phone: { type: Number, required: true },
    address: { type: String, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("patient", patientSchema);