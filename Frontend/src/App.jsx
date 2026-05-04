import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css';

// ---------------- COMMON & PUBLIC COMPONENTS ----------------
import Nav from "./comp/Nav";
import Home from "./comp/Home";
import Login from "./comp/Login";
import Logout from "./comp/Logout";
import Register from "./comp/Register";
import Resetpwd from "./comp/Resetpwd";
import ProtectedRoute from "./comp/ProtectedRoute";

// ---------------- ADMIN COMPONENTS ----------------
import Admindashboard from "./admin/AdminDashboard";
import Adddoctor from "./admin/Adddoctor";
import Addreceptionist from "./admin/Addreceptionist";
import Viewdoctordetails from "./admin/Viewdoctordetails";
import Viewallreceptionist from "./admin/Viewallreceptionist";
import Viewallusers from "./admin/Viewalluser";

// ---------------- DOCTOR COMPONENTS ----------------
import Viewdoctorappointments from "./doctor/Viewdoctorappoinments";
import Viewdoctorprescription from "./doctor/Viewdoctorprescription";
import Addprescription from "./doctor/Addprescription";
import Editdoctor from "./doctor/Editdoctor";

// ---------------- RECEPTIONIST COMPONENTS ----------------
import Bookappointment from "./receptionist/Bookappointment";
import Regpatients from "./receptionist/Regpatients";
import Editreceptionist from "./receptionist/Editreceptionist";
import Viewpatients from "./receptionist/Viewpatients";

// ---------------- PATIENT COMPONENTS ----------------
import Viewpatientappointment from "./patient/Viewpatientappointment";
import Viewpatientprescription from "./patient/Viewpatientprescription";
// Assuming Searchdoctors is in the patient folder or comp folder
import Searchdoctors from "./patient/searchdoctors"; 
import AdminviewAppointments from './admin/AdminviewAppointments';
import EditProfiles from './admin/Editprofiles';

const App = () => {
  return (
    <BrowserRouter>
      {/* The Navbar sits outside the Routes so it is always visible */}
      <Nav />
      
      <div className="main-content" style={{ padding: "20px" }}>
        <Routes>
          {/* ================= PUBLIC ROUTES ================= */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/reg" element={<Register />} />
          <Route path="/resetpwd" element={<Resetpwd />} />

          {/* ================= ADMIN ROUTES ================= */}
          <Route path="/admindashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Admindashboard />
            </ProtectedRoute>
          } />
          <Route path="/adddoctor" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Adddoctor />
            </ProtectedRoute>
          } />
          <Route path="/addreceptionist" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Addreceptionist />
            </ProtectedRoute>
          } />
          <Route path="/viewdoctordetails" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Viewdoctordetails />
            </ProtectedRoute>
          } />
          <Route path="/viewallreceptionist" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Viewallreceptionist />
            </ProtectedRoute>
          } />
          <Route path="/viewallusers" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Viewallusers />
            </ProtectedRoute>
          } />
           <Route path="/adminviewappointments" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminviewAppointments />
            </ProtectedRoute>
          } />
          
            <Route path="/editprofiles" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EditProfiles />
              </ProtectedRoute>
            } />

          {/* ================= DOCTOR ROUTES ================= */}
          <Route path="/viewdoctorappointments" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <Viewdoctorappointments />
            </ProtectedRoute>
          } />
          <Route path="/viewdoctorprescription" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <Viewdoctorprescription />
            </ProtectedRoute>
          } />
          <Route path="/addprescription" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <Addprescription />
            </ProtectedRoute>
          } />
          <Route path="/editdoctor" element={
            <ProtectedRoute allowedRoles={['doctor', 'admin']}>
              <Editdoctor />
            </ProtectedRoute>
          } />

          {/* ================= RECEPTIONIST ROUTES ================= */}
          <Route path="/bookappointment" element={
            <ProtectedRoute allowedRoles={['receptionist','patient']}>
              <Bookappointment />
            </ProtectedRoute>
          } />
          <Route path="/registerpatient" element={
            <ProtectedRoute allowedRoles={['receptionist']}>
              <Regpatients />
            </ProtectedRoute>
          } />
          <Route path="/editreceptionist" element={
            <ProtectedRoute allowedRoles={['receptionist', 'admin']}>
              <Editreceptionist />
            </ProtectedRoute>
          } />
          

          {/* ================= PATIENT ROUTES ================= */}
          <Route path="/viewpatientappointment" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Viewpatientappointment />
            </ProtectedRoute>
          } />
          <Route path="/viewpatientprescription" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Viewpatientprescription />
            </ProtectedRoute>
          } />

          {/* ================= SHARED ROUTES (Receptionist & Patient) ================= */}
         <Route path="/searchdoctors" element={
            <ProtectedRoute allowedRoles={['receptionist', 'patient']}>
              <Searchdoctors />
            </ProtectedRoute>
          } />
          
          <Route path="/viewpatients" element={
            <ProtectedRoute allowedRoles={['receptionist', 'doctor', 'admin']}>
              <Viewpatients />
            </ProtectedRoute>
          } />
          {/* Fallback route for undefined paths */}
          <Route path="*" element={<h2 style={{ textAlign: "center", marginTop: "50px" }}>404 - Page Not Found</h2>} />

        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;