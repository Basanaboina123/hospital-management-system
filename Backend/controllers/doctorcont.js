let appointmentmodel = require('../models/appointment');
let prescriptionmodel = require('../models/prescription');
let doctormodel = require("../models/doctor");

/**
 * GET: Fetches all active appointments assigned to a specific doctor.
 * Uses the doctor's email from the query parameters to identify the doctor.
 */
let viewassignpatients = async (req, res) => {
  try {
    // 1. Grab the email of the CURRENTLY logged-in doctor from the URL query
    const currentDoctorEmail = req.query.email;

    // Safety check: If no email is provided, stop immediately
    if (!currentDoctorEmail) {
      return res.json({ msg: "Authentication error: No email provided.", data: [] });
    }

    // 2. Find this specific doctor in the database to retrieve their unique ID
    const doctor = await doctormodel.findOne({ email: currentDoctorEmail });
    
    // Safety check: If the doctor doesn't exist in the database, stop
    if (!doctor) {
      return res.json({ msg: "Doctor account not found.", data: [] });
    }

    // 3. STRICT FILTER: Only fetch appointments where the doctorId matches THIS doctor's _id
    let data = await appointmentmodel.find({ 
      doctorId: doctor._id, // This is the lock!
      isActive: true 
    });

    if (data && data.length > 0) {
      res.json({ msg: "Assigned Patients fetched", data });
    } else {
      res.json({ msg: "You have no appointments scheduled.", data: [] });
    }
  } catch (err) {
    console.error("Error in fetching assigned patients:", err);
    res.json({ err: "Error in fetching assigned patients" });
  }
};

/**
 * DELETE: Removes a specific appointment from the database based on patient email.
 */
let deleteappointment = async (req, res) => {
  try {
    const { email } = req.body;

    let data = await appointmentmodel.findOneAndDelete({ email });

    if (data) {
      res.json({ msg: "Appointment deleted successfully" });
    } else {
      res.json({ msg: "Appointment not found" });
    }
  } catch (err) {
    res.json({ err: "Error deleting appointment" });
  }
};

/**
 * POST: Adds a new prescription or updates an existing one for a patient-doctor pair.
 * Implements an 'upsert' pattern by checking for existing records first.
 */
let addprescription = async (req, res) => {
  try {
    const { email, doctorname } = req.body;

    // Check if a prescription already exists for this specific patient and doctor
    let existing = await prescriptionmodel.findOne({
      email: email,
      doctorname: doctorname
    });

    if (existing) {
      // Update existing prescription details
      await prescriptionmodel.findOneAndUpdate(
        { email: email, doctorname: doctorname },
        { $set: req.body }
      );

      return res.json({ msg: "Prescription updated successfully" });
    }

    // Create a new prescription if none exists
    let prescription = new prescriptionmodel(req.body);
    await prescription.save();

    res.json({ msg: "Prescription added successfully" });

  } catch (err) {
    res.json({ err: "Error in saving prescription" });
  }
};

/**
 * DELETE: Removes a prescription record from the database using the patient's email.
 */
let deleteprescription = async (req, res) => {
  try {
    const { email } = req.body;

    let data = await prescriptionmodel.findOneAndDelete({ email });

    if (data) {
      res.json({ msg: "prescription deleted successfully" });
    } else {
      res.json({ msg: "prescription not found" });
    }
  } catch (err) {
    res.json({ err: "Error deleting prescription" });
  }
};

/**
 * GET: Searches for doctors based on name or specialization using case-insensitive regex.
 */
let searchdoctors = async (req, res) => {
  try {
    const { name, specialization } = req.query;

    let query = {};

    // Apply case-insensitive partial match search
    if (name) {
      query.name = { $regex: name, $options: "i" };
    }

    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    let data = await doctormodel.find(query);
    res.json(data);
  } catch {
    res.json([]);
  }
};

/**
 * GET: Retrieves the prescription history for a specific doctor.
 * Results are sorted by creation date (newest first).
 */
let viewdoctorprescription = async (req, res) => {
  try {
    // 1. Extract the doctor's email from the URL query string
    let docEmail = req.query.email;

    if (!docEmail) {
      return res.json({ msg: "Doctor email is required to fetch history.", data: [] });
    }

    // 2. Search for active prescriptions matching THIS doctor's email
    let data = await prescriptionmodel.find({ 
      doctoremail: docEmail, 
      isActive: true 
    }).sort({ createdAt: -1 }); 

    // 3. Send the data back to the frontend
    if (data && data.length > 0) {
      res.json({ msg: "Prescriptions fetched successfully", data: data });
    } else {
      res.json({ msg: "You have not written any prescriptions yet.", data: [] });
    }
  } catch (err) {
    console.error("Error fetching doctor prescriptions:", err);
    res.json({ err: "Server error while fetching prescriptions" });
  }
};

/**
 * POST: Fetches a single doctor's profile data using their email.
 */
let getdoctor = async (req, res) => {
  try {
    let data = await doctormodel.findOne({ email: req.body.email });

    if (data) {
      res.json({ msg: "Doctor fetched", data });
    } else {
      res.json({ msg: "Doctor not found" });
    }
  } catch {
    res.json({ err: "Error fetching doctor" });
  }
};

/**
 * PUT: Updates textual profile details for a doctor.
 */
let editdoctor = async (req, res) => {
  try {
    let { email, name, specialization, experience } = req.body;

    let data = await doctormodel.findOneAndUpdate(
      { email },
      { name, specialization, experience }
    );

    if (data) {
      res.json({ msg: "Doctor details updated" });
    } else {
      res.json({ msg: "Doctor not found" });
    }
  } catch {
    res.json({ err: "Error updating doctor" });
  }
};

/**
 * PUT: Updates a doctor's profile image filename in the database.
 */
let editdoctorimage = async (req, res) => {
  try {
    let email = req.body.email;
    let doctorimg = req.file.filename;

    let data = await doctormodel.findOneAndUpdate(
      { email },
      { doctorimg }
    );

    if (data) {
      res.json({ msg: "Doctor image updated" });
    } else {
      res.json({ msg: "Doctor not found" });
    }
  } catch {
    res.json({ err: "Error updating doctor image" });
  }
};

/**
 * PUT: Updates appointment details (patient name, doctor name, date, time) for a specific patient email.
 */
let editdoctorappointment = async (req, res) => {
  try {
    const { email, patientname, doctorname, date, time } = req.body;

    let updatedData = await appointmentmodel.findOneAndUpdate({ email },
      {
        patientname,
        doctorname,
        date,
        time
      },
    );

    if (updatedData) {
      res.json({
        msg: "Appointment updated successfully",
        data: updatedData
      });
    } else {
      res.json({ msg: "Appointment not found" });
    }
  } catch (err) {
    res.json({ err: "Error updating appointment" });
  }
};

/**
 * PUT: Updates prescription details for a specific patient email.
 */
let editdoctorprescription = async (req, res) => {
  try {
    const {
      email,
      patientname,
      doctorname,
      problem,
      prescription,
      revisitdate
    } = req.body;

    let updatedData = await prescriptionmodel.findOneAndUpdate(
      { email }, 
      {
        patientname,
        doctorname,
        problem,
        prescription,
        revisitdate
      },
      { new: true }
    );

    if (updatedData) {
      res.json({
        msg: "Prescription updated successfully",
        data: updatedData
      });
    } else {
      res.json({ msg: "Prescription not found" });
    }
  } catch (err) {
    res.json({ err: "Error updating prescription" });
  }
};

/**
 * PATCH/PUT: Specifically updates the status field (e.g., 'confirmed', 'cancelled') of an appointment by its ID.
 */
let editappointmentstatus = async (req, res) => {
  try {
    // 1. Grab the appointment ID and the new status from the frontend request
    const { id, status } = req.body; 

    // 2. Find the appointment by its ID and update the status field
    let updatedAppt = await appointmentmodel.findByIdAndUpdate(
      id, 
      { status: status }, 
      { new: true } // Return the updated document
    );

    if (updatedAppt) {
      res.json({ status: true, msg: "Appointment status updated successfully!" });
    } else {
      res.json({ status: false, msg: "Appointment not found." });
    }
  } catch (err) {
    console.error("Error updating appointment status:", err);
    res.json({ status: false, msg: "Server error while updating status." });
  }
};

module.exports={viewassignpatients,addprescription,getdoctor,searchdoctors,deleteprescription,deleteappointment,viewdoctorprescription,editdoctor,editdoctorimage,editdoctorappointment,editdoctorprescription,editappointmentstatus}