import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const Addprescription = () => {
  const [form, setForm] = useState({
    email: "", 
    patientname: "", 
    problem: "",
    prescription: "",
    instructions: "",
    revisitdate: ""
  });
  
  const [patients, setPatients] = useState([]); 
  const [msg, setMsg] = useState("");

  // Triggers the retrieval of patients assigned to the logged-in doctor on component load
  useEffect(() => {
    fetchAssignedPatients();
  }, []);

  // Fetches a unique list of patients who have appointments with the current doctor
  const fetchAssignedPatients = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) return;

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let doctorEmail = parsedInfo.email; 

      let res = await axios.get(`http://localhost:5000/viewassignpatients?email=${doctorEmail}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.data && res.data.data.length > 0) {
        const uniquePatients = Array.from(new Set(res.data.data.map(a => a.email)))
          .map(email => res.data.data.find(a => a.email === email));
        
        setPatients(uniquePatients);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error loading your assigned patients.");
    }
  };

  // Synchronizes form input changes and automatically populates the patient name based on email selection
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "email") {
      const selectedPatient = patients.find(p => p.email === value);
      setForm({ 
        ...form, 
        email: value, 
        patientname: selectedPatient ? selectedPatient.patientname : "" 
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Validates the form and submits the prescription data to the backend database
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email) {
      setMsg("Please select an assigned patient.");
      return;
    }

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";
      let parsedInfo = JSON.parse(info);
      
      let prescriptionData = {
        ...form,
        doctoremail: parsedInfo.email, 
        doctorname: `Dr. ${parsedInfo.name}`
      };

      let res = await axios.post("http://localhost:5000/addprescription", prescriptionData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.msg === "Prescription added successfully" || res.data.status) {
        setMsg("Prescription saved and sent to patient!");
        setForm({ email: "", patientname: "", problem: "", prescription: "", instructions: "", revisitdate: "" });
      } else {
        setMsg(res.data.msg || res.data.err);
      }
      
      setTimeout(() => setMsg(""), 4000);

    } catch (err) {
      console.error(err);
      setMsg("Server error while saving the prescription.");
    }
  };

  return (
  <div className="add-prescription-container">
    <h2 className="form-title">Write a Prescription</h2>
    
    <p className="status-message" style={{ color: msg.includes("saved") ? "green" : "red" }}>
      {msg}
    </p>

    <form onSubmit={handleSubmit} className="prescription-form">
      
      <div className="form-group">
        <label>Select Assigned Patient:</label>
        <select name="email" value={form.email} onChange={handleChange} required>
          <option value="">-- Choose a Patient --</option>
          {patients.map((patient) => (
            <option key={patient._id} value={patient.email}>
              {patient.patientname} ({patient.email})
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Diagnosis / Problem:</label>
        <input 
          type="text" 
          name="problem" 
          placeholder="e.g., Viral Fever, Hypertension" 
          value={form.problem} 
          onChange={handleChange} 
          required 
        />
      </div>

      <div className="form-group">
        <label>Prescribed Medicines:</label>
        <textarea 
          name="prescription" 
          rows="4" 
          placeholder="e.g., Paracetamol 500mg - 1 tab - twice a day" 
          value={form.prescription} 
          onChange={handleChange} 
          required 
        ></textarea>
      </div>

      <div className="form-group">
        <label>Additional Instructions / Diet Plan:</label>
        <textarea 
          name="instructions" 
          rows="3" 
          placeholder="e.g., Drink plenty of fluids, rest for 3 days." 
          value={form.instructions} 
          onChange={handleChange} 
          required 
        ></textarea>
      </div>

      <div className="form-group">
        <label>Next Revisit Date (Optional):</label>
        <input 
          type="date" 
          name="revisitdate" 
          min={new Date().toISOString().split('T')[0]} 
          value={form.revisitdate} 
          onChange={handleChange} 
        />
      </div>

      <button type="submit" className="save-btn">
        Save Prescription
      </button>
    </form>
  </div>
);
};

export default Addprescription;