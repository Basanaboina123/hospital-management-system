let mongoose = require("mongoose");

/**
 * Schema for managing medical appointments.
 * Links patients and doctors using ObjectIds for relational integrity.
 */
let appointmentSchema = new mongoose.Schema({
    // Reference to the patient collection
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'patient', required: true },
    // Reference to the doctors collection
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'doctors', required: true },
    patientname: String, 
    email: String,
    department: {
        type: String,
        required: true
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    // Status tracking with predefined options
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    // Soft delete flag
    isActive: { type: Boolean, default: true }
}, { timestamps: true }); // Automatically manages createdAt and updatedAt fields

module.exports = mongoose.model("appointments", appointmentSchema);