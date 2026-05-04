 let appointmentmodel = require('../models/appointment');
let prescriptionmodel = require('../models/prescription');

/**
 * GET: Retrieves all appointments for a specific patient.
 * Uses the patient's name from the URL parameters and populates 
 * the doctor's name from the referenced 'doctors' collection.
 */
let viewpatientappointments = async (req, res) => {
  try {
    // Queries the appointment collection by patient name
    // .populate('doctorId', 'name') replaces the doctor ID with the actual doctor's name
    let data = await appointmentmodel.find({ patientname: req.params.patientname })
      .populate('doctorId', 'name');
    
    if (data.length > 0) {
      res.json({ msg: "Appointments fetched", data });
    } else {
      res.json({ msg: "No Appointments Found" });
    }
  } catch (err) {
    console.error("Error in fetching appointments:", err);
    res.json({ err: "Error in fetching appointments" });
  }
};

/**
 * GET: Retrieves the medical prescription history for a specific patient.
 * Filters by patient email and ensures only active records are returned.
 */
let viewpatientprescriptions = async (req, res) => {
  try {
    // 1. Grab the patient's email from the URL query string (?email=...)
    let patientEmail = req.query.email;

    if (!patientEmail) {
      return res.json({ msg: "Patient email is required.", data: [] });
    }

    // 2. Search the prescriptions collection for this specific patient
    // .sort({ createdAt: -1 }) ensures the most recent prescriptions appear first
    let data = await prescriptionmodel.find({ 
      email: patientEmail, // Matches the patient's email field in the schema
      isActive: true 
    }).sort({ createdAt: -1 });

    if (data && data.length > 0) {
      res.json({ msg: "Prescriptions fetched successfully", data: data });
    } else {
      res.json({ msg: "You have no prescription records available.", data: [] });
    }
  } catch (err) {
    console.error("Error fetching patient prescriptions:", err);
    res.json({ err: "Server error while fetching prescriptions" });
  }
};

module.exports = { viewpatientappointments, viewpatientprescriptions };