import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Addreceptionist = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "", 
    phone: "",
    department: ""
  });
  
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState("");

  // Updates the local state for text inputs as the administrator types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Stores the selected image file in the component state for later upload
  const handleImage = (e) => {
    setImage(e.target.files[0]);
  };

  // Processes the form submission by bundling data into a FormData object and sending it to the API
  const handleSubmit = async (e) => {
    e.preventDefault();

    let fd = new FormData();
    fd.append("name", form.name);
    fd.append("email", form.email);
    fd.append("password", form.password); 
    fd.append("phone", form.phone);
    fd.append("department", form.department);
    
    if (image) {
      fd.append("receptionistimg", image);
    }

    try {
      // Retrieves the admin's authentication token from cookies to authorize the request
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends the receptionist data and image to the server with the necessary security headers
      let res = await axios.post("http://localhost:5000/addreceptionist", fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${token}` 
        }
      });

      setMsg(res.data.msg);
      
      // Resets the form fields and file input to their default states after a successful addition
      if (res.data.msg === "Receptionist added successfully") {
        setForm({
          name: "",
          email: "",
          password: "",
          phone: "",
          department: ""
        });
        setImage(null);
        document.getElementById("recImgInput").value = ""; 
      }
      
      // Clears the status notification message from the screen after 4 seconds
      setTimeout(() => setMsg(""), 4000);

    } catch (err) {
      console.error(err);
      setMsg("Error connecting to the server.");
    }
  };

  return (
  <div className="add-receptionist-container">
    <h2 className="form-title">Add New Receptionist</h2>
    <p className="status-message">{msg}</p>

    <form onSubmit={handleSubmit} className="admin-form">
      <div className="form-group">
        <label>Receptionist Name :</label>
        <input type="text" name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Email ID :</label>
        <input type="email" name="email" placeholder="Email Address" value={form.email} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Temporary Password :</label>
        <input type="password" name="password" placeholder="Assign a login password" value={form.password} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Phone Number :</label>
        <input type="number" name="phone" placeholder="Contact Number" value={form.phone} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Department :</label>
        <select name="department" value={form.department} onChange={handleChange} required>
          <option value="">-- Choose a Department --</option>
          <option value="Cardiology">Cardiology</option>
          <option value="Neurology">Neurology</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="Pediatrics">Pediatrics</option>
          <option value="Gynecology">Gynecology</option>
          <option value="ENT">ENT</option>
          <option value="General Medicine">General Medicine</option>
        </select>
      </div>

      <div className="form-group">
        <label>Profile Image :</label>
        <input type="file" id="recImgInput" className="file-input" accept="image/*" onChange={handleImage} required />
      </div>

      <button type="submit" className="submit-btn">Add Receptionist</button>
    </form>
  </div>
);
};

export default Addreceptionist;