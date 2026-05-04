import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';

const Searchdoctors = () => {
  const [doctors, setDoctors] = useState([]); 
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState(""); 
  const [msg, setMsg] = useState("");
  const [userRole, setUserRole] = useState(""); 
  const navigate = useNavigate();

  // Automatically fetches the doctor directory and user role when the component mounts
  useEffect(() => {
    fetchDirectory();
  }, []);

  // Retrieves the full doctor list and handles smart-filtering for receptionists based on their department
  const fetchDirectory = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) { setMsg("Authentication error. Please log in again."); return; }
      
      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let email = parsedInfo.email;
      let role = parsedInfo.role; 
      
      setUserRole(role);

      let docRes = await axios.get("http://localhost:5000/searchdoctors", {
        headers: { Authorization: `Bearer ${token}` }
      });

      let doctorData = Array.isArray(docRes.data) ? docRes.data : docRes.data.data;

      if (doctorData && doctorData.length > 0) {
        setDoctors(doctorData); 
      } else {
        setMsg("No active doctors found.");
      }

      // Automatically pre-selects the receptionist's own department to streamline their search
      if (role === 'receptionist' && doctorData) {
        try {
          let recRes = await axios.get(`http://localhost:5000/getreceptionist?email=${email}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (recRes.data.data && recRes.data.data.department) {
            setSelectedDept(recRes.data.data.department);
          }
        } catch (e) {
          console.error("Failed to fetch receptionist department.");
        }
      }

    } catch (err) {
      console.error(err);
      setMsg("Error loading the doctor directory.");
    }
  };

  // Generates a unique list of doctor specializations to populate the department dropdown
  const uniqueDepartments = [...new Set(doctors.map(doc => doc.specialization))].filter(Boolean);

  // Computes the filtered doctor list in real-time based on both text input and department selection
  const filteredDoctors = doctors.filter((doc) => {
    const docName = doc.name ? doc.name.toLowerCase() : "";
    const docSpec = doc.specialization ? doc.specialization.toLowerCase() : "";
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = docName.includes(searchLower) || docSpec.includes(searchLower);
    const matchesDept = selectedDept === "" || docSpec === selectedDept.toLowerCase();

    return matchesSearch && matchesDept;
  });

  // Redirects the user to the booking page while passing the selected doctor's information via state
  const handleBookDoctor = (doc) => {
    navigate("/bookappointment", { 
      state: { department: doc.specialization, doctorId: doc._id } 
    });
  };

  return (
  <div className="search-doctors-container">
    <h2 className="directory-title">Hospital Doctor Directory</h2>
    <p className="error-message">{msg}</p>

    <div className="search-controls">
      <input 
        type="text" 
        className="search-input"
        placeholder="Search by doctor name..."
        value={searchTerm} 
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <select 
        className="dept-select"
        value={selectedDept} 
        onChange={(e) => setSelectedDept(e.target.value)}
      >
        <option value="">All Departments</option>
        {uniqueDepartments.map((dept, index) => (
          <option key={index} value={dept}>{dept}</option>
        ))}
      </select>
    </div>

    <div className="doctors-grid">
      {filteredDoctors.length > 0 ? (
        filteredDoctors.map((doc) => (
          <div key={doc._id} className="doctor-card">
            <div className="card-top">
              <img 
                className="doctor-thumb"
                src={`http://localhost:5000/dimg/${doc.doctorimg}`} 
                alt="Doctor" 
                onError={(e) => { e.target.src = "https://via.placeholder.com/100?text=No+Image" }} 
              />
              <h3 className="doctor-name">Dr. {doc.name}</h3>
              <p className="doctor-spec">{doc.specialization}</p>
              <p className="doctor-exp">Experience: {doc.experience} Years</p>
            </div>
            
            <button 
              className="book-btn"
              onClick={() => handleBookDoctor(doc)}>
              Book Appointment
            </button>
          </div>
        ))
      ) : (
        <p className="empty-msg">
          {doctors.length > 0 ? "No doctors match your current filters." : "Loading directory..."}
        </p>
      )}
    </div>
  </div>
);
};

export default Searchdoctors;