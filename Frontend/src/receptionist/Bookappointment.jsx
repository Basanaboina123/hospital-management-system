import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useLocation } from 'react-router-dom';

const Bookappointment = () => {
  const location = useLocation();
  const passedData = location.state || {}; 

  const [form, setForm] = useState({
    patientname: passedData.patientname || "",
    email: passedData.email || "",
    department: passedData.department || "", 
    doctorId: passedData.doctorId || "", 
    date: "",
    time: ""
  });
  
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]); 
  const [msg, setMsg] = useState("");
  const [myDepartment, setMyDepartment] = useState("");

  // Generates the current date in YYYY-MM-DD format to restrict the date picker to today or later
  const getLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const today = getLocalDate();

  // Fetches initial doctor lists and user-specific department info when the page loads
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Loads the doctor directory and pre-filters list if a department is already specified
  const fetchInitialData = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) return;
      
      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let email = parsedInfo.email;

      let recDept = "";

      // Attempts to retrieve the receptionist's department to lock their booking view
      try {
        let recRes = await axios.get(`http://localhost:5000/getreceptionist?email=${email}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (recRes.data.data && recRes.data.data.department) {
          recDept = recRes.data.data.department;
          setMyDepartment(recDept); 
        }
      } catch (e) {
        console.log("Could not fetch receptionist department (User might be an admin/doctor).");
      }

      let docRes = await axios.get("http://localhost:5000/searchdoctors", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let doctorData = Array.isArray(docRes.data) ? docRes.data : docRes.data.data;
      if (doctorData) {
        setDoctors(doctorData);
        
        let targetDept = recDept || passedData.department || "";
        
        // Automatically updates the doctor dropdown based on the detected or passed department
        if (targetDept) {
          const availableDocs = doctorData.filter(doc => doc.specialization.toLowerCase() === targetDept.toLowerCase());
          setFilteredDoctors(availableDocs);
          
          setForm(prev => ({ 
            ...prev, 
            department: targetDept, 
            doctorId: passedData.doctorId || "" 
          }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handles form updates and filters the doctor dropdown dynamically when a department is chosen
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === "department") {
      const availableDocs = doctors.filter(doc => doc.specialization.toLowerCase() === value.toLowerCase());
      setFilteredDoctors(availableDocs);
      setForm({ ...form, department: value, doctorId: "" }); 
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Validates business hours, time intervals, and availability before submitting the booking
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.doctorId || !form.department) {
      setMsg("Please select both a department and a doctor.");
      return;
    }

    const selectedTime = form.time;
    
    // Ensures the selected time falls within the standard 9:00 AM to 9:00 PM hospital hours
    if (selectedTime < "09:00" || selectedTime > "21:00") {
      setMsg("Appointments are only available between 09:00 AM and 09:00 PM.");
      return;
    }

    // Forces users to book in 15-minute blocks to maintain an organized hospital schedule
    const minutes = parseInt(selectedTime.split(":")[1]);
    if (minutes % 15 !== 0) {
      setMsg("Appointments must be booked in 15-minute intervals (e.g., 09:00, 09:15, 09:30).");
      return;
    }

    // Prevents booking a time slot that has already occurred for the current day
    if (form.date === today) {
      const now = new Date();
      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMinute = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      if (selectedTime <= currentTime) {
        setMsg("You cannot book an appointment for a time that has already passed today.");
        return;
      }
    }

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Posts the appointment details to the server and handles overlap errors from the backend
      let res = await axios.post("http://localhost:5000/bookappointment", form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.status) {
        setMsg("Appointment booked successfully!");
        setForm({ patientname: "", email: "", department: myDepartment || "", doctorId: "", date: "", time: "" });
        if (!myDepartment) setFilteredDoctors([]);
      } else {
        // Notifies the user if the specific doctor is already busy during the requested time slot
        if (res.data.msg.includes("not available")) {
          const busyDoctor = filteredDoctors.find(d => d._id === form.doctorId);
          setMsg(`Dr. ${busyDoctor ? busyDoctor.name : "This doctor"} is already booked at ${form.time}. You can choose another time, or select a different doctor in this department for this time slot.`);
        } else {
          setMsg(res.data.msg); 
        }
      }
      setTimeout(() => setMsg(""), 6000);
    } catch (err) {
      console.error(err);
      setMsg("Server error while booking appointment.");
    }
  };

  return (
  <div className="book-appointment-container">
    <h2 className="form-title">Book an Appointment</h2>
    <p style={{ color: msg.includes("successfully") ? "green" : "red", fontWeight: "bold", padding: "0 10px" }}>
      {msg}
    </p>

    <form onSubmit={handleSubmit} className="appointment-form">
      <div className="form-group">
        <label>Patient Name:</label>
        <input type="text" name="patientname" value={form.patientname} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Patient Email:</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Department:</label>
        {myDepartment ? (
          <input type="text" name="department" value={form.department} disabled className="disabled-input" />
        ) : (
          <select name="department" value={form.department} onChange={handleChange} required>
            <option value="">-- Choose a Department --</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Neurology">Neurology</option>
            <option value="Orthopedics">Orthopedics</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Gynecology">Gynecology</option>
            <option value="ENT">ENT</option>
            <option value="General Medicine">General Medicine</option>
          </select>
        )}
      </div>

      <div className="form-group">
        <label>Select Doctor:</label>
        <select name="doctorId" value={form.doctorId} onChange={handleChange} required disabled={!form.department}>
          <option value="">-- Choose a Doctor --</option>
          {filteredDoctors.map((doc) => (
            <option key={doc._id} value={doc._id}>Dr. {doc.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Appointment Date:</label>
        <input type="date" name="date" min={today} value={form.date} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Appointment Time (9AM - 9PM):</label>
        <input type="time" name="time" min="09:00" max="21:00" step="900" value={form.time} onChange={handleChange} required />
      </div>

      <button type="submit" className="confirm-btn">Confirm Booking</button>
    </form>
  </div>
);
};

export default Bookappointment;