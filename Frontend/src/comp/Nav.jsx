import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Ct from './Ct';

const Nav = () => {
  // Accesses the global authentication state to dynamically show or hide navigation links
  let obj = useContext(Ct); 
  let navigate = useNavigate();

  // Retrieves existing session data from cookies or context to identify the current user
  let info = Cookies.get("logininfo");
  let isLoggedIn = info || (obj.state && obj.state.token);
  let role = "";
  let name = "";

  if (isLoggedIn) {
    let userData = info ? JSON.parse(info) : obj.state;
    role = userData.role;
    name = userData.name;
  }

  // Terminates the session by removing cookies and resetting the global state
  const handleLogout = () => {
    Cookies.remove("logininfo"); 
    if (obj && obj.updstate) {
      obj.updstate({}); 
    }
    navigate("/login");
  };

  return (
    <nav className="navbar">
      {/* Branding Section */}
      <div className="logo">
        Hospital Portal
      </div>

      {/* Navigation Links - Filtered by RBAC Logic */}
      <div className="nav-links">
        
        {/* Universal Access Point */}
        <Link to="/" className="nav-item">Home</Link>

        {/* ================= ADMIN INTERFACE ================= 
            Locked to system administrators for staff and user management.
        */}
        {role === 'admin' && (
          <>
            <Link to="/admindashboard" className="nav-item">Dashboard</Link>
            <Link to="/adddoctor" className="nav-item">Add Doctor</Link>
            <Link to="/addreceptionist" className="nav-item">Add Receptionist</Link>
            <Link to="/viewpatients" className="nav-item">Patients</Link>
            <Link to="/viewdoctordetails" className="nav-item">Doctors</Link>
            <Link to="/viewallreceptionist" className="nav-item">Receptionists</Link>            
            <Link to="/adminviewappointments" className="nav-item"> All Appointments</Link>
            <Link to="/viewallusers" className="nav-item">System Users</Link>
            <Link to="/editprofiles" className="nav-item">Edit Profiles</Link>
          </>
        )}

        {/* ================= DOCTOR INTERFACE ================= 
            Clinical tools for appointment and prescription management.
        */}
        {role === 'doctor' && (
          <>
            <Link to="/viewdoctorappointments" className="nav-item">Appointments</Link>
            <Link to="/addprescription" className="nav-item">Write Prescription</Link>
            <Link to="/viewdoctorprescription" className="nav-item">Prescription History</Link>
            <Link to="/viewpatients" className="nav-item">View Patients</Link>
          </>
        )}

        {/* ================= RECEPTIONIST INTERFACE ================= 
            Administrative tools for front-desk operations.
        */}
        {role === 'receptionist' && (
          <>
            <Link to="/registerpatient" className="nav-item">Register Patient</Link>
            <Link to="/viewpatients" className="nav-item">View Patients</Link>
            <Link to="/searchdoctors" className="nav-item">Search Doctors</Link>
          </>
        )}

        {/* ================= PATIENT INTERFACE ================= 
            Personal healthcare portal for records and scheduling.
        */}
        {role === 'patient' && (
          <>
            <Link to="/viewpatientappointment" className="nav-item">My Appointments</Link>
            <Link to="/viewpatientprescription" className="nav-item">My Prescriptions</Link>
            <Link to="/searchdoctors" className="nav-item">Search Doctors</Link>
          </>
        )}

        {/* SHARED SCHEDULING ACCESS */}
        {(role === 'patient' || role === 'receptionist') && (
          <Link to="/bookappointment" className="nav-item">Book Appointment</Link>
        )}

        {/* ================= AUTHENTICATION ACTIONS ================= */}
        {!isLoggedIn ? (
          <>
            <Link to="/login" className="login-link">Login</Link>
            <Link to="/reg" className="reg-link">Register</Link>
          </>
        ) : (
          <div className="user-control">
            <span className="welcome-msg">Hi {name}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Nav;