/* filename- rt.js */
let express = require('express');
// Security Middleware: verifyToken ensures a valid JWT, requireRole checks for specific permissions
const { verifyToken, requireRole } = require('../middleware/auth'); 

// --- CONTROLLER IMPORTS ---
// User-related (Auth, OTP, Password Reset)
const { adduser, userlogin, sendotp, resetpwd } = require('../controllers/usercon');
// Patient-specific operations
const { viewpatientappointments, viewpatientprescriptions } = require('../controllers/patientcont');
// Receptionist-specific operations (Booking, Patient Management)
const { registerpatient, bookappointment, viewpatients, deletepatient, getreceptionist, editreceptionist, editreceptionistimage } = require('../controllers/receptionistcont');
// Doctor-specific operations (Prescriptions, Appointments, Profile)
const { viewassignpatients, addprescription, getdoctor, editdoctor, editdoctorimage, searchdoctors, deleteappointment, viewdoctorprescription, deleteprescription, editdoctorappointment, editdoctorprescription, editappointmentstatus } = require('../controllers/doctorcont');
// Admin-specific operations (System Dashboard, User Management, Staff Onboarding)
const { admindashboard, viewallusers, deleteuser, adddoctor, addreceptionist, uploaddoctor, uploadreceptionist, deletedoctor, viewdoctordetails, viewallreceptionist, deletereceptionist, viewallappointments } = require('../controllers/admincont');

let rt = express.Router();

/**
 * PUBLIC ROUTES
 * These endpoints do not require a token and are open for guest access 
 * (Login, Registration, and Password Recovery).
 */
rt.post("/reg", adduser);
rt.post("/login", userlogin);
rt.get("/sendotp/:email", sendotp);
rt.post("/resetpwd", resetpwd);


/**
 * PATIENT ROUTES
 * Locked to users with the 'patient' role.
 */
rt.get("/viewpatientappointments/:patientname", verifyToken, requireRole('patient'), viewpatientappointments);
rt.get("/viewpatientprescriptions", verifyToken, requireRole('patient'), viewpatientprescriptions);


/**
 * RECEPTIONIST ROUTES
 * Locked to users with the 'receptionist' role.
 * Note: Image uploads use the specific 'uploadreceptionist' multer configuration.
 */
rt.post("/registerpatient", verifyToken, requireRole('receptionist'), registerpatient);
rt.get("/viewpatients", verifyToken, viewpatients);
rt.delete("/deletepatient", verifyToken, requireRole('receptionist'), deletepatient);
rt.put("/editreceptionistimage", verifyToken, uploadreceptionist.single("receptionistimg"), editreceptionistimage);


/**
 * DOCTOR ROUTES
 * Locked to users with the 'doctor' role.
 * Includes medical status updates and prescription management.
 */
rt.get("/viewassignpatients", verifyToken, requireRole('doctor'), viewassignpatients);
rt.post("/addprescription", verifyToken, requireRole('doctor'), addprescription);
rt.delete("/deleteappointment", verifyToken, requireRole('doctor'), deleteappointment);
rt.get("/viewdoctorprescription", verifyToken, requireRole('doctor'), viewdoctorprescription);
rt.put("/editdoctorimage", verifyToken, uploaddoctor.single("doctorimg"), editdoctorimage);
rt.delete("/deleteprescription", verifyToken, requireRole('doctor'), deleteprescription);
rt.put("/editdoctorappointment", verifyToken, requireRole('doctor'), editdoctorappointment);
rt.put("/editdoctorprescription", verifyToken, requireRole('doctor'), editdoctorprescription);
rt.put("/editappointmentstatus", verifyToken, requireRole('doctor'), editappointmentstatus);


/**
 * SHARED ROUTES
 * Requires 'verifyToken' (must be logged in), but open to multiple roles 
 * such as Doctors, Receptionists, and Patients.
 */
rt.get("/searchdoctors", verifyToken, searchdoctors); //receptionist and patient can search doctors by specialization or name
rt.post("/bookappointment", verifyToken, bookappointment); // receptionists and patients can book appointments
rt.post("/getdoctor", verifyToken, getdoctor);
rt.put("/editdoctor", verifyToken, editdoctor);
rt.get("/getreceptionist", verifyToken, getreceptionist);
rt.put("/editreceptionist", verifyToken, editreceptionist);


/**
 * ADMIN ROUTES
 * Strictly locked to users with the 'admin' role.
 * Handles system-wide data management and staff record creation.
 */
rt.get("/viewallappointments", verifyToken, requireRole('admin'), viewallappointments);
rt.get("/admindashboard", verifyToken, requireRole('admin'), admindashboard);
rt.get("/viewallusers", verifyToken, requireRole('admin'), viewallusers);
rt.delete("/deleteuser", verifyToken, requireRole('admin'), deleteuser);
rt.post("/adddoctor", verifyToken, requireRole('admin'), uploaddoctor.single('doctorimg'), adddoctor);
rt.post("/addreceptionist", verifyToken, requireRole('admin'), uploadreceptionist.single('receptionistimg'), addreceptionist);
rt.get("/viewdoctordetails", verifyToken, requireRole('admin'), viewdoctordetails);
rt.get("/viewallreceptionist", verifyToken, requireRole('admin'), viewallreceptionist);
rt.delete("/deletedoctor", verifyToken, requireRole('admin'), deletedoctor);
rt.delete("/deletereceptionist", verifyToken, requireRole('admin'), deletereceptionist);

module.exports = rt;