import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewpatientappointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [msg, setMsg] = useState("");

  // Automatically triggers the retrieval of the patient's appointment history upon component mount
  useEffect(() => {
    fetchMyAppointments();
  }, []);

  // Fetches appointment records for the logged-in patient and sorts them by date
  const fetchMyAppointments = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) {
        setMsg("Authentication error. Please log in again.");
        return;
      }

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let patientName = parsedInfo.name; 

      // Sends a request to the server using the patient's name as a URL parameter for identification
      let res = await axios.get(`http://localhost:5000/viewpatientappointments/${patientName}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });

      if (res.data.data && res.data.data.length > 0) {
        // Arranges the appointment list chronologically with the most recent dates appearing first
        const sortedData = res.data.data.sort((a, b) => new Date(b.date) - new Date(a.date));
        setAppointments(sortedData);
      } else {
        setMsg(res.data.msg || "You have no appointments scheduled.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching your appointment history.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">My Appointment History</h2>
    
    <p className="status-message" style={{ color: appointments.length === 0 ? "#f39c12" : "red" }}>
      {msg}
    </p>
    
    {appointments.length > 0 && (
      <div className="table-responsive">
        <table className="appointment-table">
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Department</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {/* Iterates through the sorted appointment array to generate dynamic table rows */}
            {appointments.map((item) => (
              <tr key={item._id}>
                <td className="doc-name-cell">
                  {item.doctorId?.name ? `Dr. ${item.doctorId.name}` : "Assigned Doctor"}
                </td>
                
                <td className="dept-cell">
                  {item.department || "N/A"}
                </td>
                
                <td>{item.date}</td>
                <td>{item.time}</td>
                
                <td>
                  {/* Dynamically styles the status badge based on whether the appointment is completed, cancelled, or confirmed */}
                  <span className="status-badge" style={{
                    background: item.status === "Completed" ? "#2ecc71" : 
                                item.status === "Cancelled" ? "#e74c3c" : 
                                item.status === "Confirmed" ? "#3498db" : "#f1c40f",
                    color: item.status === "Completed" || item.status === "Cancelled" || item.status === "Confirmed" ? "white" : "black",
                  }}>
                    {item.status || "Scheduled"}
                  </span>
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

export default Viewpatientappointment;