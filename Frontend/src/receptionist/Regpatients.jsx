import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom'; 

const Regpatients = () => {
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", age: "", gender: "", bloodgroup: "", address: ""
  });
  
  const [msg, setMsg] = useState("");
  const navigate = useNavigate(); 

  // Synchronizes the patient registration form inputs with the local component state
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Authenticates the receptionist, saves the patient record, and handles auto-redirection to the booking page
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Submits the new patient details to the backend with the required authorization headers
      let res = await axios.post("http://localhost:5000/registerpatient", form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Validates the response and redirects the user to the booking form while passing patient details
      if (res.data.status || (res.data.msg && res.data.msg.toLowerCase().includes("exists"))) {
        alert(res.data.status ? "Patient registered successfully!" : "Patient account already exists. Redirecting to booking...");
        
        // Transfers the patient's name and email to the next page to pre-fill the appointment form
        navigate("/bookappointment", { 
          state: { patientname: form.name, email: form.email } 
        });
      } else {
        setMsg(res.data.msg || res.data.err); 
      }
      setTimeout(() => setMsg(""), 5000);

    } catch (err) {
      console.error(err);
      setMsg("Server error while registering patient.");
    }
  };

  return (
    <div className="register-patient-container" style={{ maxWidth: "600px", margin: "40px auto", textAlign: "center" }}>
      <h2>Register New Patient</h2>
      <p style={{ color: "red", fontWeight: "bold" }}>{msg}</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px", textAlign: "left" }}>
        <label>Full Name:</label>
        <input type="text" name="name" value={form.name} onChange={handleChange} required style={{ padding: "10px" }} />

        <label>Email ID:</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required style={{ padding: "10px" }} />

        <label>Temporary Password (For Patient Login):</label>
        <input type="password" name="password" placeholder="Assign a default password" value={form.password} onChange={handleChange} required style={{ padding: "10px" }} />

        <label>Phone Number:</label>
        <input type="number" name="phone" value={form.phone} onChange={handleChange} required style={{ padding: "10px" }} />

        <div style={{ display: "flex", gap: "20px" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "5px" }}>
            <label>Age:</label>
            <input type="number" name="age" value={form.age} onChange={handleChange} required style={{ padding: "10px" }} />
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "5px" }}>
            <label>Gender:</label>
            <select name="gender" value={form.gender} onChange={handleChange} required style={{ padding: "10px" }}>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <label>Blood Group:</label>
        <input type="text" name="bloodgroup" placeholder="e.g., O+, A-" value={form.bloodgroup} onChange={handleChange} required style={{ padding: "10px" }} />

        <label>Address:</label>
        <textarea name="address" rows="3" value={form.address} onChange={handleChange} required style={{ padding: "10px" }}></textarea>

        <button type="submit" style={{ padding: "12px", background: "#3498db", color: "white", border: "none", cursor: "pointer", fontWeight: "bold", marginTop: "10px", borderRadius: "5px" }}>
          Register Patient & Book
        </button>
      </form>
    </div>
  );
};

export default Regpatients;