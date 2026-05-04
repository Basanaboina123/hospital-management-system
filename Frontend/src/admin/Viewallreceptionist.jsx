import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewallreceptionist = () => {
  const [data, setData] = useState([]);
  const [msg, setMsg] = useState("");

  // Fetches the receptionist list automatically when the component is first displayed
  useEffect(() => {
    fetchReceptionists();
  }, []);

  // Requests the complete list of receptionists from the server using Admin authentication
  const fetchReceptionists = async () => {
    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.get("http://localhost:5000/viewallreceptionist", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.data) {
        setData(res.data.data);
      } else {
        setMsg(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching receptionists.");
    }
  };

  // Permanently removes a receptionist from the database and updates the UI list
  const delRec = async (email) => {
    if (!window.confirm("Are you sure you want to remove this receptionist?")) return;

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends a DELETE request to the server with the specific receptionist's email
      let res = await axios.delete("http://localhost:5000/deletereceptionist", {
        headers: { Authorization: `Bearer ${token}` },
        data: { email: email }
      });

      if (res.data.msg === "Receptionist deleted successfully") {
        // Filters the local state to remove the deleted record without a page reload
        setData(data.filter((item) => item.email !== email));
      } else {
        alert(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting receptionist.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">All Hospital Receptionists</h2>
    <p className="status-message">{msg}</p>
    
    <div className="table-responsive">
      <table className="staff-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {/* Iterates through the receptionist data to build the table rows dynamically */}
          {data.map((item) => (
            <tr key={item._id}>
              <td className="img-cell">
                <img 
                  src={`http://localhost:5000/rimg/${item.receptionistimg}`} 
                  alt="Receptionist" 
                  className="staff-avatar"
                  // Provides a fallback image if the staff profile picture fails to load
                  onError={(e) => { e.target.src = "https://via.placeholder.com/50?text=Staff" }}
                />
              </td>
              <td className="bold-text">{item.name}</td>
              <td>{item.email}</td>
              <td>{item.phone}</td>
              <td className="dept-tag">{item.department}</td>
              <td>
                <button className="delete-btn" onClick={() => delRec(item.email)}>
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

export default Viewallreceptionist;