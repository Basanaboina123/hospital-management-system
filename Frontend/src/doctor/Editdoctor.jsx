import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

const Editdoctor = () => {
  const [searchEmail, setSearchEmail] = useState("");
  const [isDoctorFound, setIsDoctorFound] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "", 
    specialization: "",
    experience: ""
  });
  
  const [img, setImg] = useState(null);
  const [preview, setPreview] = useState("");
  const [msg, setMsg] = useState("");

  // Queries the database for a specific doctor's details using their email address
  const handleSearch = async (e) => {
    e.preventDefault();
    setMsg("Searching for doctor...");
    setIsDoctorFound(false); 
    setImg(null); 
    setPreview("");

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      let res = await axios.post("http://localhost:5000/getdoctor", 
        { email: searchEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.data) {
        let currentData = res.data.data;
        setForm({
          name: currentData.name || "",
          email: currentData.email || "",
          specialization: currentData.specialization || "",
          experience: currentData.experience || ""
        });

        if (currentData.doctorimg) {
          setPreview(`http://localhost:5000/dimg/${currentData.doctorimg}`);
        }
        
        setIsDoctorFound(true); 
        setMsg("Doctor found! You can now edit their details.");
      } else {
        setMsg(res.data.msg || "Doctor not found. Please check the email.");
      }
    } catch (err) {
      console.error(err);
      setMsg("Failed to search for doctor.");
    }
  };

  // Updates the local form state as the administrator edits text fields
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Processes the selected image file and generates a local URL for an instant UI preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImg(file);
      setPreview(URL.createObjectURL(file)); 
    }
  };

  // Synchronizes the updated text and profile image with the backend server via separate API calls
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("Updating doctor profile...");

    try {
      let info = Cookies.get("logininfo");
      let token = info ? JSON.parse(info).token : "";

      // Sends updated text details to the server using a PUT request
      let resText = await axios.put("http://localhost:5000/editdoctor", form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Performs a secondary multipart upload if a new profile image was selected
      if (img) {
        const formData = new FormData();
        formData.append("email", form.email); 
        formData.append("doctorimg", img); 

        await axios.put("http://localhost:5000/editdoctorimage", formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data" 
          }
        });
      }

      setMsg("Profile and image updated successfully!");
      setTimeout(() => setMsg(""), 4000);

    } catch (err) {
      console.error(err);
      setMsg("Server error while updating profile.");
    }
  };

  return (
  <div className="edit-profile-container">
    
    {/* ================= SEARCH SECTION ================= */}
    <h3 className="section-title">Search Doctor</h3>
    <form onSubmit={handleSearch} className="search-form">
      <input 
        type="email" 
        className="search-input-field"
        placeholder="Enter Doctor's Email..." 
        value={searchEmail} 
        onChange={(e) => setSearchEmail(e.target.value)}
        required 
      />
      <button type="submit" className="search-btn">
        Search
      </button>
    </form>

    <p className="status-message" style={{ color: msg.includes("successfully") || msg.includes("found") ? "green" : "red" }}>
      {msg}
    </p>

    {/* ================= EDIT FORM SECTION ================= */}
    {isDoctorFound && (
      <div className="edit-form-wrapper">
        <hr className="divider" />
        
        <div className="image-preview-container">
          <img 
            src={preview || "https://via.placeholder.com/150?text=No+Image"} 
            alt="Doctor Preview" 
            className="profile-preview-img"
          />
        </div>

        <form onSubmit={handleSubmit} className="profile-edit-form">
          
          <div className="form-group">
            <label>Update Profile Picture:</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="file-upload-input"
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
            <label>Specialization:</label>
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
            <label>Experience (in years):</label>
            <input 
              type="number" 
              name="experience" 
              value={form.experience} 
              onChange={handleChange} 
              required 
            />
          </div>

          <button type="submit" className="save-changes-btn">
            Save Doctor Changes
          </button>
        </form>
      </div>
    )}
  </div>
);
};

export default Editdoctor;