import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewdoctordetails = () => {
  const [data, setData] = useState([]);
  const [msg, setMsg] = useState("");

  // Automatically fetches the doctor list when the component is first mounted
  useEffect(() => {
    fetchDoctors();
  }, []);

  // Retrieves all doctor profiles from the server using the Admin's authentication token
  const fetchDoctors = async () => {
    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.get("http://localhost:5000/viewdoctordetails", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.data) {
        setData(res.data.data);
      } else {
        setMsg(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching doctors.");
    }
  };

  // Removes a doctor's record from the database and updates the UI by filtering the local state
  const delDoc = async (email) => {
    if (!window.confirm("Are you sure you want to remove this doctor?")) return;

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends a DELETE request to the server with the doctor's email and security headers
      let res = await axios.delete("http://localhost:5000/deletedoctor", {
        headers: { Authorization: `Bearer ${token}` },
        data: { email: email } 
      });

      if (res.data.msg === "Doctor deleted successfully") {
        // Updates the table instantly by removing the deleted doctor from the local array
        setData(data.filter((item) => item.email !== email));
      } else {
        alert(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting doctor.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">All Doctors</h2>
    <p className="status-message">{msg}</p>
    
    <div className="table-responsive">
      <table className="doctor-details-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Email</th>
            <th>Specialization</th>
            <th>Experience</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {/* Maps over the doctor data array to generate table rows dynamically */}
          {data.map((item) => (
            <tr key={item._id}>
              <td className="img-cell">
                <img 
                  src={`http://localhost:5000/dimg/${item.doctorimg}`} 
                  alt="Doctor" 
                  className="doctor-avatar"
                  // Replaces the broken image with a placeholder if the doctor's photo fails to load
                  onError={(e) => { e.target.src = "https://via.placeholder.com/50?text=Doc" }}
                />
              </td>
              <td className="bold-text">{item.name}</td>
              <td>{item.email}</td>
              <td className="spec-text">{item.specialization}</td>
              <td>{item.experience} Years</td>
              <td>
                <button className="delete-btn" onClick={() => delDoc(item.email)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
};

export default Viewdoctordetails;