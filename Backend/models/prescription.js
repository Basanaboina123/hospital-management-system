let mongoose = require("mongoose");

/**
 * Schema for Prescriptions.
 * Used by doctors to issue medical advice and patients to view history.
 */
let prescriptionSchema = new mongoose.Schema({
    patientname: String,
    email: String,       // The patient's email for easy lookup
    doctoremail: String, // Reference for the issuing doctor
    doctorname: String,
    problem: String,     // Diagnosis or patient complaint
    prescription: String,// Medication details
    instructions: String,// Dosage and usage notes
    revisitdate: Date,
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("prescriptions", prescriptionSchema);
