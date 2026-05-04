import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const AdminviewAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [msg, setMsg] = useState("");

  // Triggers the initial data load of all hospital appointments when the component mounts
  useEffect(() => {
    fetchAppointments();
  }, []);

  // Retrieves the complete list of appointments from the server using Admin authentication
  const fetchAppointments = async () => {
    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Fetches all appointment records with authorization headers for security
      let res = await axios.get("http://localhost:5000/viewallappointments", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.status) {
        setAppointments(res.data.data);
      } else {
        setMsg(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error loading hospital schedule.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">Hospital Master Schedule</h2>
    <p className="status-message">{msg}</p>

    {/* Conditionally renders the master appointment table if data is successfully retrieved */}
    {appointments.length > 0 && (
      <div className="table-responsive">
        <table className="master-schedule-table">
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Patient Email</th>
              <th>Department</th>
              <th>Assigned Doctor</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {/* Maps through the appointments array to generate dynamic table rows */}
            {appointments.map((appt) => (
              <tr key={appt._id}>
                <td className="bold-text">{appt.patientname}</td>
                <td className="bold-text">{appt.email}</td>
                <td className="dept-cell">{appt.department}</td>
                <td className="doc-cell">
                  {appt.doctorId?.name ? `Dr. ${appt.doctorId.name}` : "N/A"}
                </td>
                <td>{appt.date}</td>
                <td>{appt.time}</td>
                <td>
                    {/* Dynamically styles the status indicator based on the appointment's current state */}
                   <span className={`status-pill ${appt.status?.toLowerCase() || 'scheduled'}`} style={{
                    background: appt.status === "Completed" ? "#2ecc71" : 
                                appt.status === "Cancelled" ? "#e74c3c" : 
                                appt.status === "Confirmed" ? "#3498db" : "#f1c40f",
                    color: appt.status === "Completed" || appt.status === "Cancelled" || appt.status === "Confirmed" ? "white" : "black",
                  }}>
                    {appt.status || "Scheduled"}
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

export default AdminviewAppointments;