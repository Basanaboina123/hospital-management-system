let um = require("../models/user");
let bcrypt = require("bcrypt");
let jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

/**
 * POST: Handles public registration for patients.
 * 1. Checks for existing users to prevent duplicate accounts.
 * 2. Hashes the password using bcrypt for secure storage.
 * 3. Forces the role to 'patient' to prevent unauthorized elevation of privileges.
 */
let adduser = async (req, res) => {
    try {
        let data = await um.findOne({ "email": req.body.email });
        if (data) {
            return res.json({ "msg": "An account with this email already exists" });
        }
        
        // Use a salt factor of 10 for a good balance between security and performance
        let pwdhash = await bcrypt.hash(req.body.password, 10);
        
        // Ensure role defaults to patient for public registrations
        let user = new um({ ...req.body, "password": pwdhash, role: "patient" });
        await user.save();
        
        res.json({ "msg": "User added successfully" });
    } catch (err) {
        console.error("Error in Registration:", err);
        res.json({ "err": "Error in Registration" });
    }
};

/**
 * POST: Universal Login for all roles (Admin, Doctor, Receptionist, Patient).
 * 1. Verifies the user exists and is not "soft-deleted" (isActive: true).
 * 2. Compares the provided password with the stored hash.
 * 3. Generates a JWT (JSON Web Token) containing the user's ID, email, and role.
 */
let userlogin = async (req, res) => {
    try {
        let data = await um.findOne({ "email": req.body.email });
        
        if (!data) {
            return res.json({ "msg": "Invalid Email" });
        }

        // Security check: Block access if the account was deactivated by an Admin
        if (data.isActive === false) {
            return res.json({ "msg": "This account has been deactivated." });
        }

        // Compare plain text password with hashed password
        let ismatch = await bcrypt.compare(req.body.password, data.password);
        if (ismatch) {
            // Sign a token with a secret key to manage sessions on the frontend
            let token = jwt.sign(
                { "id": data._id, "email": data.email, "role": data.role }, 
                process.env.JWT_SECRET || "12345"
            );
            
            res.json({ 
                "msg": "Login Successfull", 
                "token": token, 
                "email": data.email, 
                "name": data.name, 
                "role": data.role 
            });
        } else {
            res.json({ "msg": "Invalid Password" });
        }
    } catch (err) {
        console.error("Error in Login:", err);
        res.json({ "err": "Error in Login" });
    }
};

/**
 * CONFIG: Nodemailer Transporter
 * Configured for Gmail SMTP using secure port 465.
 * Uses environment variables for sensitive credentials.
 */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, 
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS, 
  },
});

/**
 * GET: Generates and sends a 4-digit OTP for password recovery.
 * 1. Verifies the email belongs to an active user account.
 * 2. Generates a random numeric OTP.
 * 3. Stores the OTP in the user's document for later verification.
 */
let sendotp = async (req, res) => {
    try {
        let obj = await um.findOne({ email: req.params.email });

        if (!obj) {
            return res.json({ msg: "No account with given email" });
        }

        // Prevent password resets on deactivated accounts
        if (obj.isActive === false) {
            return res.json({ msg: "Cannot reset password for a deactivated account." });
        }

        // Generate a random 4-digit code
        let otp = Math.floor(1000 + Math.random() * 9000);

        obj.otp = otp;
        await obj.save();

        // Send the email with the OTP
        let info = await transporter.sendMail({
            from: `"Hospital Management" <${process.env.EMAIL_USER}>`,
            to: obj.email,
            subject: "OTP for Password Reset",
            text: `Your OTP for password reset is: ${otp}`
        });

        if (info.accepted.length > 0) {
            res.json({ msg: "OTP sent" });
        } else {
            res.json({ msg: "Error in sending OTP" });
        }

    } catch (err) {
        console.error("Error sending OTP:", err);
        res.json({ err: "Error in sending OTP. Check your .env credentials." });
    }
};

/**
 * POST: Finalizes password reset.
 * 1. Validates the provided OTP against the one stored in the database.
 * 2. Hashes the new password before saving.
 * 3. Clears the OTP field to prevent reuse.
 */
let resetpwd = async (req, res) => {
    try {
        let obj = await um.findOne({ email: req.body.email });

        if (!obj) {
            return res.json({ msg: "No account with given email" });
        }

        // Validate the OTP provided by the user
        if (obj.otp != req.body.otp) {
            return res.json({ msg: "Invalid OTP" });
        }

        // Securely hash the new password
        let pwdhash = await bcrypt.hash(req.body.password, 10);

        obj.password = pwdhash;
        obj.otp = ""; // Clear OTP for security after successful reset
        await obj.save();

        res.json({ msg: "Password reset successful" });

    } catch (err) {
        console.error("Error resetting password:", err);
        res.json({ err: "Error in resetting password" });
    }
};

module.exports = { userlogin, adduser, sendotp, resetpwd };