import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewdoctorappointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [msg, setMsg] = useState("");

  // Returns the current system date in YYYY-MM-DD format for appointment comparison
  const getLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Triggers the retrieval of the doctor's specific appointment list on component mount
  useEffect(() => {
    fetchAppointments();
  }, []);

  // Retrieves assigned patients and automatically cancels past-due appointments in the database
  const fetchAppointments = async () => {
    try {
      let info = Cookies.get("logininfo");
      if (!info) {
        setMsg("Authentication error. Please log in again.");
        return;
      }
      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;
      let doctorEmail = parsedInfo.email; 

      let res = await axios.get(`http://localhost:5000/viewassignpatients?email=${doctorEmail}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });

      if (res.data.data && res.data.data.length > 0) {
        let fetchedData = res.data.data;
        const today = getLocalDate();

        // Identifies expired appointments and updates their status to 'Cancelled' via parallel API calls
        let processedData = await Promise.all(fetchedData.map(async (item) => {
          if (item.date < today && (item.status === "Scheduled" || !item.status || item.status === "pending" || item.status === "Confirmed")) {
            try {
              await axios.put("http://localhost:5000/editappointmentstatus", 
                { id: item._id, status: "Cancelled" }, 
                { headers: { Authorization: `Bearer ${token}` } }
              );
              return { ...item, status: "Cancelled" };
            } catch (err) {
              console.error("Failed to auto-cancel old appointment", err);
              return item; 
            }
          }
          return item;
        }));

        setAppointments(processedData);
      } else {
        setMsg(res.data.msg || "You have no appointments scheduled.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching your appointments.");
    }
  };

  // Manually updates an appointment's status (e.g., Completed) based on the doctor's dropdown selection
  const handleStatusChange = async (appId, newStatus) => {
    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.put("http://localhost:5000/editappointmentstatus", 
        { id: appId, status: newStatus }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.status) {
        setMsg(res.data.msg);
        fetchAppointments(); 
      } else {
        setMsg(res.data.msg);
      }
      
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      console.error(err);
      setMsg("Failed to update status.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">My Appointments</h2>
    
    <p className="status-message" style={{ color: msg.includes("successfully") ? "green" : "red" }}>
      {msg}
    </p>
    
    {appointments.length > 0 && (
      <div className="table-responsive">
        <table className="appointment-table">
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Patient Email</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status / Action</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((item) => (
              <tr key={item._id}>
                <td className="patient-name-cell">{item.patientname}</td>
                <td>{item.email}</td>
                
                <td style={{ color: item.date < getLocalDate() ? "#e74c3c" : "inherit", fontWeight: item.date < getLocalDate() ? "bold" : "normal" }}>
                  {item.date}
                </td>
                
                <td>{item.time}</td>
                
                <td>
                  <select 
                    className="status-dropdown"
                    value={item.status || "Scheduled"} 
                    onChange={(e) => handleStatusChange(item._id, e.target.value)}
                    style={{
                      background: item.status === "Completed" ? "#2ecc71" : item.status === "Cancelled" ? "#e74c3c" : "#f1c40f",
                      color: item.status === "Completed" || item.status === "Cancelled" ? "white" : "black",
                    }}
                  >
                    <option value="Scheduled" className="opt-default">Scheduled</option>
                    <option value="Confirmed" className="opt-default">Confirmed</option>
                    <option value="Completed" className="opt-default">Completed</option>
                    <option value="Cancelled" className="opt-default">Cancelled</option>
                  </select>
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

export default Viewdoctorappointments;