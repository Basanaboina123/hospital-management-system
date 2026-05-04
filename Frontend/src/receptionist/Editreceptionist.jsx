import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const Editreceptionist = () => {
  const [searchEmail, setSearchEmail] = useState("");
  const [isReceptionistFound, setIsReceptionistFound] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "", 
    phone: "",
    department: "" 
  });
  
  const [img, setImg] = useState(null);
  const [preview, setPreview] = useState("");
  const [msg, setMsg] = useState("");

  // Fetches a specific receptionist's profile from the server using their email address as a unique identifier
  const handleSearch = async (e) => {
    e.preventDefault();
    setMsg("Searching for receptionist...");
    setIsReceptionistFound(false);
    setImg(null); 
    setPreview("");

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.get(`http://localhost:5000/getreceptionist?email=${searchEmail}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });

      if (res.data.data) {
        let currentData = res.data.data;
        setForm({
          name: currentData.name || "",
          email: currentData.email || "",
          phone: currentData.phone || "",
          department: currentData.department || ""
        });

        if (currentData.receptionistimg) {
          setPreview(`http://localhost:5000/rimg/${currentData.receptionistimg}`);
        }
        
        setIsReceptionistFound(true);
        setMsg("Receptionist found! You can now edit their details.");
      } else {
        setMsg(res.data.msg || "Receptionist not found. Please check the email.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Failed to search for receptionist.");
    }
  };

  // Synchronizes changes made to the text input fields with the component's local state
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handles new profile picture selection and generates a temporary URL for instant UI preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImg(file);
      setPreview(URL.createObjectURL(file)); 
    }
  };

  // Manages the dual-step update process by submitting text data and files through separate API requests
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("Updating profile...");

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Submits the updated text-based profile information (name, phone, dept) to the backend
      let resText = await axios.put("http://localhost:5000/editreceptionist", form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Performs an additional multipart/form-data upload if a new profile image was selected by the user
      if (img) {
        const formData = new FormData();
        formData.append("email", form.email); 
        formData.append("receptionistimg", img); 

        await axios.put("http://localhost:5000/editreceptionistimage", formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data" 
          }
        });
      }

      setMsg("Profile updated successfully!");
      setTimeout(() => setMsg(""), 4000);

    } catch (err) {
      console.error(err);
      setMsg("Server error while updating profile.");
    }
  };

  return (
  <div className="edit-profile-container">
    
    <h3 className="section-title">Search Receptionist</h3>
    <form onSubmit={handleSearch} className="search-form">
      <input 
        type="email" 
        className="search-input-field"
        placeholder="Enter Receptionist's Email..." 
        value={searchEmail} 
        onChange={(e) => setSearchEmail(e.target.value)}
        required 
      />
      <button type="submit" className="search-btn rec-theme-btn">
        Search
      </button>
    </form>

    <p className="status-message" style={{ color: msg.includes("successfully") || msg.includes("found") ? "green" : "red" }}>
      {msg}
    </p>

    {isReceptionistFound && (
      <div className="edit-form-wrapper">
        <hr className="divider" />
        
        <div className="image-preview-container">
          <img 
            src={preview || "https://via.placeholder.com/150?text=No+Image"} 
            alt="Profile Preview" 
            className="profile-preview-img rec-border"
          />
        </div>

        <form onSubmit={handleSubmit} className="profile-edit-form">
          
          <div className="form-group">
            <label>Update Profile Picture:</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="file-upload-input rec-dashed"
            />
          </div>

          <div className="form-group">
            <label>Email ID (Identifier):</label>
            <input 
              type="email" 
              name="email" 
              value={form.email} 
              disabled 
              className="disabled-input"
            />
          </div>

          <div className="form-group">
            <label>Full Name:</label>
            <input 
              type="text" 
              name="name" 
              value={form.name} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Phone Number:</label>
            <input 
              type="number" 
              name="phone" 
              value={form.phone} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Department:</label>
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

          <button type="submit" className="save-changes-btn rec-bg">
            Save Receptionist Changes
          </button>
        </form>
      </div>
    )}
  </div>
);
};

export default Editreceptionist;