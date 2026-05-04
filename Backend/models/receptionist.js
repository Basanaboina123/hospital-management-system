let mongoose = require("mongoose");

/**
 * Schema for Receptionist profiles.
 * Manages staff members responsible for administrative tasks.
 */
let receptionistSchema = new mongoose.Schema({
    // Link to the main authentication User record
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    receptionistimg: { type: String },
    phone: { type: String, required: true },
    department: { type: String, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("receptionist", receptionistSchema);