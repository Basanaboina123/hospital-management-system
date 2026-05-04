let patientmodel = require('../models/patient');
let appointmentmodel = require('../models/appointment');
let receptionistmodel = require('../models/receptionist');
let usermodel = require('../models/user');
let doctormodel = require('../models/doctor');
const bcrypt = require('bcrypt');
const fs = require("fs");

/**
 * POST: Registers a new patient.
 * 1. Checks if a medical profile already exists.
 * 2. Checks if a User account exists; if not, creates one with a hashed default password.
 * 3. Links the medical profile to the User account via userId.
 */
let registerpatient = async (req, res) => {
    try {
        let existingPatient = await patientmodel.findOne({ email: req.body.email });
        if (existingPatient) {
            return res.json({ status: false, msg: "Patient medical profile already exists." });
        }

        let existingUser = await usermodel.findOne({ email: req.body.email });
        let assignedUserId;

        if (existingUser) {
            assignedUserId = existingUser._id;
        } else {
            // Create login credentials for new patients
            let pwdhash = await bcrypt.hash(req.body.password || "Patient@123", 10);
            let newUser = new usermodel({
                name: req.body.name,
                email: req.body.email,
                password: pwdhash,
                phone: req.body.phone,
                role: "patient"
            });
            let savedUser = await newUser.save();
            assignedUserId = savedUser._id;
        }

        let newPatient = new patientmodel({
            ...req.body,
            userId: assignedUserId
        });
        
        await newPatient.save();
        res.json({ status: true, msg: "Patient registered and linked successfully!" });

    } catch (err) {
        console.error("Error registering patient:", err);
        res.json({ status: false, err: "Error in registering patient" });
    }
};

/**
 * POST: Books a medical appointment.
 * Includes a validation check to ensure the doctor is not already booked 
 * for the requested date and time slot.
 */
let bookappointment = async (req, res) => {
  try {
    const { patientname, email, department, doctorId, date, time } = req.body;

    // 1. Verify patient exists and is active
    let patient = await patientmodel.findOne({ email: email, isActive: true });
    if (!patient) {
      return res.json({ status: false, msg: "Patient not registered." });
    }

    // 2. PARALLEL BOOKING CHECK: Prevent double-booking the same doctor at the same time
    let existingAppointment = await appointmentmodel.findOne({ 
      doctorId: doctorId, 
      date: date, 
      time: time, 
      isActive: true 
    });

    if (existingAppointment) {
      return res.json({ status: false, msg: "Doctor is not available at this time." });
    }

    // 3. Save appointment if slot is available
    let appt = new appointmentmodel({
      patientId: patient._id, 
      patientname, 
      email,
      department, 
      doctorId,
      date,
      time
    });
    
    await appt.save();
    res.json({ status: true, msg: "Appointment booked successfully!" });

  } catch (err) {
    console.error("Error:", err);
    res.json({ status: false, msg: "Error booking appointment" });
  }
};

/**
 * GET: Fetches patient/appointment data with multi-role authorization logic.
 * - Admin: Sees all hospital patients.
 * - Receptionist: Sees patients filtered by their specific department.
 * - Doctor: Sees only patients assigned to them.
 */
let viewpatients = async (req, res) => {
  try {
    let userEmail = req.query.email; 
    let role = req.query.role; 

    // 1. ADMIN LOGIC: Global access with department sorting
    if (role === 'admin') {
      let data = await appointmentmodel.find({ isActive: true })
        .populate('patientId')
        .populate('doctorId', 'name')
        .sort({ department: 1 });

      if (data.length > 0) {
        return res.json({ msg: "All hospital patients fetched", data });
      } else {
        return res.json({ msg: "No patients found in the hospital.", data: [] });
      }
    }

    // 2. RECEPTIONIST LOGIC: Department-level access
    let receptionist = await receptionistmodel.findOne({ email: userEmail });
    if (receptionist) {
      let data = await appointmentmodel.find({ 
        department: receptionist.department, 
        isActive: true 
      }).populate('patientId').populate('doctorId', 'name'); 

      if (data.length > 0) return res.json({ msg: "Patients fetched", data });
      return res.json({ msg: `No patients found for ${receptionist.department} department.`, data: [] });
    }

    // 3. DOCTOR LOGIC: Personal assignment access
    let doctor = await doctormodel.findOne({ email: userEmail });
    if (doctor) {
      let data = await appointmentmodel.find({ 
        doctorId: doctor._id, 
        isActive: true 
      }).populate('patientId').populate('doctorId', 'name'); 

      if (data.length > 0) return res.json({ msg: "Patients fetched", data });
      return res.json({ msg: "You have no assigned patients.", data: [] });
    }

    return res.json({ msg: "User profile not found in system.", data: [] });

  } catch (err) {
    console.error(err);
    res.json({ err: "Error fetching patients" });
  }
};

/**
 * DELETE (Soft): Deactivates a patient profile by setting isActive to false.
 */
let deletepatient = async (req, res) => {
  try {
    let data = await patientmodel.findOneAndUpdate(
        { email: req.body.email },
        { isActive: false },
        { new: true }
    );

    if (data) {
      res.json({ msg: "Patient deleted successfully" });
    } else {
      res.json({ msg: "Patient not found" });
    }
  } catch (err) {
    console.error("Error deleting patient:", err);
    res.json({ err: "Error in deleting patient" });
  }
};

/**
 * GET: Retrieves receptionist profile details via query email.
 */
let getreceptionist = async (req, res) => {
  try {
    let email = req.query.email; 
    let data = await receptionistmodel.findOne({ email: email });
    
    if (data) {
      res.json({ msg: "Data fetched", data: data });
    } else {
      res.json({ msg: "Receptionist not found" });
    }
  } catch (err) {
    console.error(err);
    res.json({ err: "Error fetching data" });
  }
};

/**
 * PUT: Updates basic receptionist profile information.
 */
let editreceptionist = async (req, res) => {
  try {
    let data = await receptionistmodel.findOneAndUpdate(
      { email: req.body.email, isActive: true },
      {
        name: req.body.name,
        phone: req.body.phone,
        department: req.body.department
      },
      { new: true }
    );

    if (data) {
      res.json({ msg: "Receptionist updated successfully" });
    } else {
      res.json({ msg: "Receptionist not found" });
    }
  } catch (err) {
    console.error("Error updating receptionist:", err);
    res.json({ err: "Error in updating receptionist" });
  }
};

/**
 * PUT: Handles receptionist profile image updates.
 * Deletes the old image file from the server if it exists to save storage.
 */
let editreceptionistimage = async (req, res) => {
  try {
    let receptionist = await receptionistmodel.findOne({ email: req.body.email, isActive: true });

    if (!receptionist) {
      return res.json({ msg: "Receptionist not found" });
    }

    // Remove old image file from local storage
    if (
      receptionist.receptionistimg &&
      fs.existsSync("./receptionistimg/" + receptionist.receptionistimg)
    ) {
      fs.unlinkSync("./receptionistimg/" + receptionist.receptionistimg);
    }

    receptionist.receptionistimg = req.file.filename;
    await receptionist.save();

    res.json({ msg: "Receptionist image updated successfully" });
  } catch (err) {
    console.error("Error updating receptionist image:", err);
    res.json({ err: "Error in updating receptionist image" });
  }
};

module.exports = {
    registerpatient, 
    bookappointment, 
    viewpatients, 
    deletepatient, 
    getreceptionist, 
    editreceptionist, 
    editreceptionistimage
};