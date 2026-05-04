let doctormodel = require("../models/doctor");
let appointmentmodel = require("../models/appointment");
let usermodel = require("../models/user");
let prescriptionmodel = require("../models/prescription");
let patientmodel = require("../models/patient");
const receptionistmodel = require("../models/receptionist");
let fs = require("fs");
let multer = require('multer');
let bcrypt = require("bcrypt");

/**
 * MULTER CONFIGURATION
 * Configures disk storage for dynamic folder paths based on user roles.
 * Ensures unique filenames using timestamps to prevent overwriting.
 */
const storage = (folderPath) => multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, folderPath)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + "." + file.mimetype.split("/")[1])
  }
})

const uploadreceptionist = multer({ storage: storage('./receptionistimg') })
const uploaddoctor = multer({ storage: storage('./doctorimg') })


/**
 * GET /admindashboard
 * Fetches high-level statistics for the admin overview.
 * Only counts 'isActive: true' records to reflect actual current staff/patients.
 */
let admindashboard = async (req, res) => {
  try {
    let doctorsCount = await doctormodel.countDocuments({ isActive: true });
    let patientsCount = await patientmodel.countDocuments({ isActive: true });
    let receptionistsCount = await receptionistmodel.countDocuments({ isActive: true });

    res.json({
      msg: "Dashboard details fetched",
      data: {
        doctors: doctorsCount,
        patients: patientsCount,
        receptionists: receptionistsCount
      }
    });
  } catch (err) {
    console.error("Error fetching dashboard data:", err);
    res.json({ err: "Error in fetching dashboard data" });
  }
};


/**
 * POST /adddoctor
 * 1. Hashes password for security.
 * 2. Creates a record in 'User' for authentication.
 * 3. Creates a 'Doctor' profile linked by userId.
 */
let adddoctor = async (req, res) => {
    try {
        let pwdhash = await bcrypt.hash(req.body.password, 10);
        let newUser = new usermodel({
            name: req.body.name,
            email: req.body.email,
            password: pwdhash,
            phone: req.body.phone || "Not Provided",
            role: "doctor"
        });
        let savedUser = await newUser.save();

        let newdoctor = new doctormodel({
            ...req.body,
            userId: savedUser._id, 
            doctorimg: req.file ? req.file.filename : "default.jpg"
        });
        await newdoctor.save();

        res.json({ msg: "Doctor added successfully" });
    } catch (err) {
        console.error("Error adding doctor:", err);
        res.json({ err: "Error in adding doctor" });
    }
};

/**
 * POST /addreceptionist
 * Similar to adddoctor, creates both a login user and a staff profile.
 */
let addreceptionist = async (req, res) => {
    try {
        let pwdhash = await bcrypt.hash(req.body.password, 10);
        let newUser = new usermodel({
            name: req.body.name,
            email: req.body.email,
            password: pwdhash,
            phone: req.body.phone,
            role: "receptionist"
        });
        let savedUser = await newUser.save();

        let newreceptionist = new receptionistmodel({
            ...req.body,
            userId: savedUser._id,
            receptionistimg: req.file ? req.file.filename : "default.jpg"
        });
        await newreceptionist.save();

        res.json({ msg: "Receptionist added successfully" });
    } catch (err) {
        console.error("Error adding receptionist:", err);
        res.json({ err: "Error in adding receptionist" });
    }
};


/**
 * VIEW OPERATIONS
 * Methods to fetch all active entities in the system.
 */
let viewallusers = async (req, res) => {
  try {
    let data = await usermodel.find({ isActive: true });
    res.json({ data });
  } catch (err) {
    console.error("Error fetching all users:", err);
    res.json({ err: "Error fetching users" });
  }
};

let viewdoctordetails = async (req, res) => {
  try {
    let data = await doctormodel.find({ isActive: true });
    if (data.length > 0) {
      res.json({ msg: "Doctor details fetched", data });
    } else {
      res.json({ msg: "No doctors found", data: [] });
    }
  } catch (err) {
    console.error("Error fetching doctor details:", err);
    res.json({ err: "Error fetching doctors" });
  }
};

let viewallreceptionist = async (req, res) => {
  try {
    let data = await receptionistmodel.find({ isActive: true }); 
    if (data.length > 0) {
      res.json({ msg: "Receptionists fetched", data });
    } else {
      res.json({ msg: "No receptionists found", data: [] });
    }
  } catch (err) {
    console.error("Error fetching receptionists:", err);
    res.json({ err: "Error fetching receptionists" });
  }
};


/**
 * DELETE OPERATIONS (Soft Delete)
 * These do not remove data from the DB; they toggle 'isActive' to false.
 * This preserves data history for medical audits.
 */
let deleteuser = async (req, res) => {
  try {
    let data = await usermodel.findOneAndUpdate(
        { email: req.body.email }, 
        { isActive: false }, 
        { new: true }
    );
    if (data) {
      res.json({ msg: "User deleted successfully" });
    } else {
      res.json({ msg: "User not found" });
    }
  } catch (err) {
    console.error("Error deleting user:", err);
    res.json({ err: "Error deleting user" });
  }
};

let deletedoctor = async (req, res) => {
  try {
    const { email } = req.body;
    
    // 1. Soft delete the Doctor Profile
    let doc = await doctormodel.findOneAndUpdate(
        { email }, 
        { isActive: false }, 
        { new: true }
    );

    if (doc) {
      // 2. Prevent future logins by soft-deleting the User record
      await usermodel.findOneAndUpdate(
          { _id: doc.userId }, 
          { isActive: false }
      );
      res.json({ msg: "Doctor deleted successfully" });
    } else {
      res.json({ msg: "Doctor not found" });
    }
  } catch (err) {
    console.error("Error deleting doctor:", err);
    res.json({ err: "Error deleting doctor" });
  }
};

let deletereceptionist = async (req, res) => {
  try {
    const { email } = req.body;
    
    // 1. Soft delete the Receptionist Profile
    let rec = await receptionistmodel.findOneAndUpdate(
        { email }, 
        { isActive: false }, 
        { new: true }
    );

    if (rec) {
      // 2. Prevent future logins
      await usermodel.findOneAndUpdate(
          { _id: rec.userId }, 
          { isActive: false }
      );
      res.json({ msg: "Receptionist deleted successfully" });
    } else {
      res.json({ msg: "Receptionist not found" });
    }
  } catch (err) {
    console.error("Error deleting receptionist:", err);
    res.json({ err: "Error deleting receptionist" });
  }
};

/**
 * GET /viewallappointments
 * Administrative view of all active bookings.
 * Populates doctor names from the 'doctors' reference.
 */
 let viewallappointments = async (req, res) => {
  try {
    let data = await appointmentmodel.find({ isActive: true }).populate('doctorId', 'name').sort({ date: 1 }); 

    if (data.length > 0) {
      res.json({ status: true, data: data });
    } else {
      res.json({ status: false, msg: "No appointments found." });
    }
  } catch (err) {
    console.error(err);
    res.json({ status: false, msg: "Server Error" });
  }
};

module.exports = {
  uploaddoctor,
  uploadreceptionist,
  admindashboard,
  adddoctor,
  addreceptionist,
  viewallusers,
  viewdoctordetails,
  viewallreceptionist,
  deleteuser,
  deletedoctor,
  deletereceptionist,
  viewallappointments
};