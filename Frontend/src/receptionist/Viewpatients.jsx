import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewpatients = () => {
  const [data, setData] = useState([]);
  const [msg, setMsg] = useState("");
  const [userRole, setUserRole] = useState(""); 

  // Triggers the initial patient data fetch when the component is mounted
  useEffect(() => {
    fetchPatients();
  }, []);

  // Retrieves patient records from the server and filters out duplicates based on email
  const fetchPatients = async () => {
    try {
      let info = Cookies.get("logininfo");
      
      if (!info) {
        setMsg("Authentication error. Please log in.");
        return;
      }

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let email = parsedInfo.email;
      let role = parsedInfo.role; 
      
      setUserRole(role); 

      let res = await axios.get(`http://localhost:5000/viewpatients?email=${email}&role=${role}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.data && res.data.data.length > 0) {
        // Uses a Map to ensure only unique patient entries are displayed in the list
        const uniquePatientsMap = new Map();
        
        res.data.data.forEach((item) => {
          if (!uniquePatientsMap.has(item.email)) {
            uniquePatientsMap.set(item.email, item);
          }
        });

        const uniquePatientsArray = Array.from(uniquePatientsMap.values());
        setData(uniquePatientsArray);
      } else {
        setMsg(res.data.msg || "No Patients Found");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching patient records.");
    }
  };

  // Removes a patient record from the database and updates the UI state immediately
  const delPatient = async (email) => {
    if (!window.confirm("Are you sure you want to remove this patient?")) return;

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends a delete request to the backend with the specific patient email and security token
      let res = await axios.delete("http://localhost:5000/deletepatient", {
        headers: { Authorization: `Bearer ${token}` },
        data: { email: email }
      });

      if (res.data.msg === "Patient deleted successfully") {
        // Filters the local array to remove the deleted patient without needing a page refresh
        setData(data.filter((item) => item.email !== email));
      } else {
        alert(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting patient.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">
      {userRole === 'admin' && "All Hospital Patients (Sorted by Department)"}
      {userRole === 'receptionist' && "My Department Patients"}
      {userRole === 'doctor' && "My Assigned Patients"}
    </h2>
    
    <p className="status-message" style={{ color: data.length === 0 ? "#f39c12" : "red" }}>
      {msg}
    </p>
    
    {data.length > 0 && (
      <div className="table-responsive">
        <table className="patient-table">
          <thead style={{ background: userRole === 'admin' ? "#8e44ad" : "#34495e", color: "#ecf0f1" }}>
            <tr>
              <th>Patient Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Phone</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Blood Group</th>
              <th>Address</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => {
              const patientdetails = item.patientId || {}; 
              
              return (
                <tr key={item._id}>
                  <td className="patient-name-cell">
                    {patientdetails.name ? patientdetails.name : "N/A"}
                  </td>
                  <td>{item.email}</td>
                  
                  <td style={{ color: "#e64622", fontWeight: "bold" }}>
                    {item.department}
                  </td>
                  
                  <td>{patientdetails.phone ? patientdetails.phone : "N/A"}</td>
                  <td>{patientdetails.age ? `${patientdetails.age} yrs` : "N/A"}</td>
                  <td>{patientdetails.gender ? patientdetails.gender : "N/A"}</td>
                  
                  <td style={{ color: "#c0392b", fontWeight: "bold" }}>
                    {patientdetails.bloodgroup ? patientdetails.bloodgroup : "N/A"}
                  </td>
                  
                  <td className="address-cell">{patientdetails.address ? patientdetails.address : "N/A"}</td>
                  
                  <td>
                    <button className="delete-btn" onClick={() => delPatient(item.email)}>
                      Delete
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
};

export default Viewpatients;