import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });
  
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  // Updates the form state dynamically as the user types into the input fields
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Submits the registration data to the server and handles the post-registration workflow
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    
    try {
      let res = await axios.post("http://localhost:5000/reg", form);
      
      if (res.data.msg === "User added successfully") {
        setMsg("Registration successful! Redirecting to login...");
        
        // Pauses briefly to show success feedback before moving the user to the login page
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setMsg(res.data.msg);
      }
    } catch (err) {
      console.error(err);
      setMsg("Server error during registration.");
    }
  };

  return (
    <div className="register-container" style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
      <h2>Patient Registration</h2>
      
      <p style={{ color: msg.includes("successful") ? "green" : "red", fontWeight: "bold" }}>
        {msg}
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input 
          type="text" 
          name="name" 
          placeholder="Full Name" 
          value={form.name} 
          onChange={handleChange} 
          required 
          style={{ padding: "10px" }}
        />
        
        <input 
          type="email" 
          name="email" 
          placeholder="Email Address" 
          value={form.email} 
          onChange={handleChange} 
          required 
          style={{ padding: "10px" }}
        />
        
        <input 
          type="password" 
          name="password" 
          placeholder="Create a Password" 
          value={form.password} 
          onChange={handleChange} 
          required 
          style={{ padding: "10px" }}
        />
        
        <input 
          type="number" 
          name="phone" 
          placeholder="Phone Number" 
          value={form.phone} 
          onChange={handleChange} 
          required 
          style={{ padding: "10px" }}
        />

        <button type="submit" style={{ padding: "10px", background: "#3498db", color: "white", border: "none", cursor: "pointer", fontWeight: "bold" }}>
          Register Account
        </button>
      </form>

      <div style={{ marginTop: "20px" }}>
        <p>Already have an account? <Link to="/login">Login here</Link></p>
      </div>
    </div>
  );
};

export default Register;