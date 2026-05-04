import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewpatientprescription = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [msg, setMsg] = useState("");

  // Automatically triggers the prescription history fetch when the component mounts
  useEffect(() => {
    fetchMyPrescriptions();
  }, []);

  // Retrieves all prescriptions for the logged-in patient by passing their email to the API
  const fetchMyPrescriptions = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) {
        setMsg("Authentication error. Please log in again.");
        return;
      }

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      
      // Extracts the email from the session cookie to identify the specific patient
      let patientEmail = parsedInfo.email; 

      // Sends a secure GET request with the patient's email as a query parameter
      let res = await axios.get(`http://localhost:5000/viewpatientprescriptions?email=${patientEmail}`, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.data && res.data.data.length > 0) {
        // Sorts the records to ensure the most recent medical advice appears at the top
        const sortedData = res.data.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setPrescriptions(sortedData);
      } else {
        setMsg(res.data.msg || "You have no prescription records available.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching your prescription history.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">My Medical Prescriptions</h2>
    
    <p className="status-message" style={{ color: prescriptions.length === 0 ? "#f39c12" : "red" }}>
      {msg}
    </p>
    
    {prescriptions.length > 0 && (
      <div className="table-responsive">
        <table className="prescription-table">
          <thead>
            <tr>
              <th>Prescribing Doctor</th>
              <th>Diagnosis / Problem</th>
              <th>Prescribed Medicines</th>
              <th>Instructions / Diet</th>
              <th>Next Revisit Date</th>
              <th>Date Issued</th>
            </tr>
          </thead>
          <tbody>
            {/* Iterates through the prescription array to render each record into the table */}
            {prescriptions.map((item) => (
              <tr key={item._id}>
                <td className="doc-info-cell">
                  <div className="doc-name">{item.doctorname || "Assigned Doctor"}</div>
                  <div className="doc-email">{item.doctoremail}</div>
                </td>
                
                <td className="problem-cell">{item.problem}</td>
                <td className="pre-wrap-text">{item.prescription}</td>
                <td className="pre-wrap-text">{item.instructions}</td>
                
                {/* Formats the revisit date into a user-friendly local date string */}
                <td className="revisit-date">
                  {item.revisitdate ? new Date(item.revisitdate).toLocaleDateString() : "Not Scheduled"}
                </td>
                
                {/* Converts the system timestamp into a readable issuance date */}
                <td className="issued-date">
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

export default Viewpatientprescription;