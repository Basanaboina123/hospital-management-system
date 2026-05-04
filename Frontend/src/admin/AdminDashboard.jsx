import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const Admindashboard = () => {
  const [stats, setStats] = useState({
    doctors: 0,
    patients: 0,
    receptionists: 0
  });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true); 

  // Triggers the data fetching process as soon as the dashboard component is loaded
  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Retrieves hospital statistics from the backend by validating the Admin's security token
  const fetchDashboardStats = async () => {
    try {
      let info = Cookies.get("logininfo");
      
      if (!info) {
        setMsg("Authentication error. Please log in as Admin.");
        setLoading(false);
        return;
      }

      let parsedInfo = JSON.parse(info);
      let token = parsedInfo.token;

      let res = await axios.get("http://localhost:5000/admindashboard", {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("Admin Dashboard Response:", res.data);

      // Populates the dashboard stats state with data received from the server response
      if (res.data && res.data.data) {
        setStats({
          doctors: res.data.data.doctors || 0,
          patients: res.data.data.patients || 0,
          receptionists: res.data.data.receptionists || 0
        });
      } else {
        setMsg(res.data.msg || res.data.err || "Failed to load stats.");
      }
    } catch (err) {
      console.error("Axios Error:", err);
      setMsg("Error fetching dashboard data. Please check your backend terminal.");
    } finally {
      // Switches the loading state to false to reveal the statistics cards to the user
      setLoading(false);
    }
  };

  return (
  <div className="admin-dashboard-container">
    <h2 className="dashboard-title">Admin Dashboard</h2>
    <p className="status-message">{msg}</p>

    {/* Conditionally renders either a loading message or the statistical data grid */}
    {loading ? (
      <div className="loading-state">
        <h3 className="loading-text">Loading hospital statistics...</h3>
      </div>
    ) : (
      <div className="stats-grid">
        
        <div className="stat-card doctor-stat">
          <h3 className="stat-label">Total Doctors</h3>
          <p className="stat-count">{stats.doctors}</p>
        </div>
        
        <div className="stat-card reception-stat">
          <h3 className="stat-label">Total Receptionists</h3>
          <p className="stat-count">{stats.receptionists}</p>
        </div>

        <div className="stat-card patient-stat">
          <h3 className="stat-label">Total Patients</h3>
          <p className="stat-count">{stats.patients}</p>
        </div>

      </div>
    )}
  </div>
);
};

export default Admindashboard;