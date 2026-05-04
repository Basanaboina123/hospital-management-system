import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewdoctorprescription = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [msg, setMsg] = useState("");

  // Automatically fetches the doctor's historical prescriptions when the component loads
  useEffect(() => {
    fetchPrescriptions();
  }, []);

  // Retrieves all past prescriptions written by the logged-in doctor using their email and token
  const fetchPrescriptions = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) {
        setMsg("Authentication error. Please log in again.");
        return;
      }

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let doctorEmail = parsedInfo.email; 

      // Sends a GET request with the doctor's email as a query parameter for filtering results
      let res = await axios.get(`http://localhost:5000/viewdoctorprescription?email=${doctorEmail}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.data && res.data.data.length > 0) {
        setPrescriptions(res.data.data);
      } else {
        setMsg(res.data.msg || "You have not written any prescriptions yet.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching prescription history.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">Prescription History</h2>
    
    <p className="status-message" style={{ color: prescriptions.length === 0 ? "#f39c12" : "red" }}>
      {msg}
    </p>
    
    {prescriptions.length > 0 && (
      <div className="table-responsive">
        <table className="doctor-prescription-table">
          <thead>
            <tr>
              <th>Patient Details</th>
              <th>Diagnosis / Problem</th>
              <th>Prescribed Medicines</th>
              <th>Instructions</th>
              <th>Next Revisit Date</th>
              <th>Date Prescribed</th>
            </tr>
          </thead>
          <tbody>
            {/* Iterates through the prescription array to render each record in a table row */}
            {prescriptions.map((item) => (
              <tr key={item._id}>
                <td className="patient-info-cell">
                  <div className="patient-name">{item.patientname}</div>
                  <div className="patient-email">{item.email}</div>
                </td>
                
                <td className="problem-text">{item.problem}</td>
                <td className="pre-wrap-text">{item.prescription}</td>
                <td className="pre-wrap-text">{item.instructions}</td>
                
                {/* Formats the revisit date into a readable local string for the UI */}
                <td className="revisit-date-cell">
                  {item.revisitdate ? new Date(item.revisitdate).toLocaleDateString() : "Not Scheduled"}
                </td>
                
                {/* Formats the record creation timestamp into a standard date format */}
                <td className="date-issued-cell">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
};

export default Viewdoctorprescription;