import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Adddoctor = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "", 
    specialization: "",
    experience: ""
  });
  
  const [image, setImage] = useState(null);
  const [msg, setMsg] = useState("");

  // Updates the text-based form fields in the local state as the admin types
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Captures and stores the selected image file from the file input field
  const handleImage = (e) => {
    setImage(e.target.files[0]);
  };

  // Packages form data and the image file into a multipart request for server-side processing
  const handleSubmit = async (e) => {
    e.preventDefault();

    let fd = new FormData();
    fd.append("name", form.name);
    fd.append("email", form.email);
    fd.append("password", form.password); 
    fd.append("specialization", form.specialization);
    fd.append("experience", form.experience);
    
    if (image) {
      fd.append("doctorimg", image);
    }

    try {
      // Retrieves the admin's JWT token from cookies to authorize the secure API request
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends the doctor's details and image to the backend using a secure multipart POST request
      let res = await axios.post("http://localhost:5000/adddoctor", fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${token}` 
        }
      });

      setMsg(res.data.msg);
      
      // Clears all input fields and resets the file picker upon successful doctor creation
      if (res.data.msg === "Doctor added successfully") {
        setForm({
          name: "",
          email: "",
          password: "",
          specialization: "",
          experience: ""
        });
        setImage(null);
        document.getElementById("doctorImgInput").value = ""; 
      }
      
      // Removes the success or error message from the UI after a short delay
      setTimeout(() => setMsg(""), 4000);

    } catch (err) {
      console.error(err);
      setMsg("Error connecting to the server.");
    }
  };

  return (
  <div className="add-doctor-container">
    <h2 className="form-title">Add New Doctor</h2>
    <p className="status-message">{msg}</p>

    <form onSubmit={handleSubmit} className="admin-form">
      <div className="form-group">
        <label>Doctor Name :</label>
        <input type="text" name="name" placeholder="Dr. Name" value={form.name} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Email ID :</label>
        <input type="email" name="email" placeholder="Doctor's Email" value={form.email} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Temporary Password :</label>
        <input type="password" name="password" placeholder="Assign a login password" value={form.password} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Specialization :</label>
        <select name="specialization" value={form.specialization} onChange={handleChange} required>
          <option value="">-- Choose a specialization --</option>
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
        <label>Experience (in years) :</label>
        <input type="text" name="experience" placeholder="e.g., 5" value={form.experience} onChange={handleChange} required />
      </div>

      <div className="form-group">
        <label>Profile Image :</label>
        <input type="file" id="doctorImgInput" className="file-input" accept="image/*" onChange={handleImage} required />
      </div>

      <button type="submit" className="submit-btn">Add Doctor</button>
    </form>
  </div>
);
};

export default Adddoctor;