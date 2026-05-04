let mongoose = require("mongoose");

/**
 * Schema for Doctor profiles.
 * Extends the basic User model with professional details.
 */
let doctorSchema = new mongoose.Schema({
    // Link to the main authentication User record
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    email: String,
    doctorimg: String, // URL/Path for profile image
    specialization: String,
    experience: String,
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("doctors", doctorSchema);