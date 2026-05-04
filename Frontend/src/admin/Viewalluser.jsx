import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Viewallusers = () => {
  const [data, setData] = useState([]);
  const [msg, setMsg] = useState("");

  // Automatically triggers the user list retrieval when the component is first rendered
  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetches all registered system login accounts from the backend using admin authentication
  const fetchUsers = async () => {
    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.get("http://localhost:5000/viewallusers", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.data) {
        setData(res.data.data);
      } else {
        setMsg(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      setMsg("Error fetching users.");
    }
  };

  // Permanently removes a user's login credentials from the database and updates the UI
  const delUser = async (email) => {
    if (!window.confirm("Are you sure you want to deactivate this user login?")) return;

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends a delete request to the server specifically targeting the user's unique email
      let res = await axios.delete("http://localhost:5000/deleteuser", {
        headers: { Authorization: `Bearer ${token}` },
        data: { email: email }
      });

      if (res.data.msg === "User deleted successfully") {
        // Removes the user from the local state array to refresh the table without a reload
        setData(data.filter((item) => item.email !== email));
      } else {
        alert(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting user.");
    }
  };

  return (
  <div className="view-container">
    <h2 className="page-title">All System Users (Logins)</h2>
    <p className="status-message">{msg}</p>
    
    <div className="table-responsive">
      <table className="users-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {/* Dynamically generates a table row for every user found in the system data */}
          {data.map((item) => (
            <tr key={item._id}>
              <td className="user-name-cell">{item.name}</td>
              <td>{item.email}</td>
              <td>
                <span className={`role-badge ${item.role}`}>
                  {item.role}
                </span>
              </td>
              <td>
                <button className="deactivate-btn" onClick={() => delUser(item.email)}>
                  Deactivate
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

export default Viewallusers;